import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { MapPin, Building2, Banknote, Tag } from 'lucide-react';
import type { Opportunity, Company } from '../types';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router';

// Type colors for markers - обновлены под вашу гамму
const TYPE_COLORS: Record<string, string> = {
  vacancy: '#4EACE9',
  internship: '#F8FFB4',
  mentorship: '#162E3E',
  event: '#E2E5E6',
};

const TYPE_LABELS: Record<string, string> = {
  vacancy: 'Вакансия',
  internship: 'Стажировка',
  mentorship: 'Менторство',
  event: 'Мероприятие',
};

const FORMAT_LABELS: Record<string, string> = {
  office: 'Офис',
  hybrid: 'Гибрид',
  remote: 'Удалённо',
  online: 'Онлайн',
};

function formatSalary(salary?: Opportunity['salary']): string {
  if (!salary) return '';
  const { min, max, currency } = salary;
  const cur = currency === 'RUB' ? '₽' : currency;
  if (min && max) return `${min.toLocaleString('ru')} – ${max.toLocaleString('ru')} ${cur}`;
  if (min) return `от ${min.toLocaleString('ru')} ${cur}`;
  if (max) return `до ${max.toLocaleString('ru')} ${cur}`;
  return '';
}

interface PopupInfo {
  opportunity: Opportunity;
  company?: Company;
  x: number;
  y: number;
}

interface Props {
  opportunities: Opportunity[];
}

export function MapView({ opportunities }: Props) {
  const { companies, isOpportunityFavorited } = useApp();
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [popup, setPopup] = useState<PopupInfo | null>(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    import('leaflet').then((L) => {
      const Leaflet = L.default || L;

      delete (Leaflet.Icon.Default.prototype as any)._getIconUrl;

      const map = Leaflet.map(mapRef.current!, {
        center: [55.7558, 37.6176],
        zoom: 5,
        zoomControl: true,
      });

      Leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      leafletMapRef.current = map;
      setMapReady(true);

      map.on('click', () => setPopup(null));
    });

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!leafletMapRef.current || !mapReady) return;

    import('leaflet').then((L) => {
      const Leaflet = L.default || L;

      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];

      opportunities.forEach(opp => {
        const company = companies.find(c => c.id === opp.companyId);
        const isFav = isOpportunityFavorited(opp.id);
        let color = TYPE_COLORS[opp.type] || '#4EACE9';
        if (isFav) color = '#ef4444';

        const icon = Leaflet.divIcon({
          html: `
            <div style="
              width: 36px;
              height: 36px;
              background: ${color};
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              border: 3px solid white;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
              display: flex;
              align-items: center;
              justify-content: center;
            ">
              <div style="
                transform: rotate(45deg);
                color: ${color === '#F8FFB4' ? '#162E3E' : 'white'};
                font-size: 14px;
                font-weight: 700;
                text-align: center;
                line-height: 1;
                padding-top: 2px;
              ">${opp.type === 'event' ? '★' : opp.type === 'mentorship' ? '♦' : opp.type === 'internship' ? '●' : '▲'}</div>
            </div>
          `,
          className: '',
          iconSize: [36, 36],
          iconAnchor: [18, 36],
        });

        const marker = Leaflet.marker([opp.location.lat, opp.location.lng], { icon });
        marker.addTo(leafletMapRef.current);

        marker.on('click', (e: any) => {
          e.originalEvent.stopPropagation();
          const point = leafletMapRef.current.latLngToContainerPoint([opp.location.lat, opp.location.lng]);
          const mapRect = mapRef.current!.getBoundingClientRect();
          setPopup({
            opportunity: opp,
            company,
            x: point.x,
            y: point.y,
          });
        });

        markersRef.current.push(marker);
      });
    });
  }, [opportunities, mapReady, companies, isOpportunityFavorited]);

  const salary = popup ? formatSalary(popup.opportunity.salary) : '';

  return (
    <div className="relative w-full h-full">
      <style>{`
        .leaflet-container { font-family: inherit; }
        .leaflet-control-attribution { font-size: 10px; }
      `}</style>

      <div ref={mapRef} className="w-full h-full" />

      {/* Legend */}
      <div className="absolute bottom-8 left-4 bg-white rounded-xl shadow-lg border border-[#E2E5E6] p-3 z-[1000]">
        <p className="text-xs font-semibold text-[#162E3E] mb-2">Легенда</p>
        <div className="space-y-1">
          {Object.entries(TYPE_LABELS).map(([type, label]) => (
            <div key={type} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ background: TYPE_COLORS[type] }}
              />
              <span className="text-xs text-[#162E3E]/60">{label}</span>
            </div>
          ))}
          <div className="flex items-center gap-2 pt-1 border-t border-[#E2E5E6]">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-xs text-[#162E3E]/60">Избранное</span>
          </div>
        </div>
      </div>

      {/* Popup */}
      {popup && (
        <>
          <div
            className="fixed inset-0 z-[999]"
            onClick={() => setPopup(null)}
          />
          <div
            className="absolute z-[1000] w-72 bg-white rounded-2xl shadow-2xl border border-[#E2E5E6] overflow-hidden"
            style={{
              left: Math.min(popup.x + 10, (mapRef.current?.clientWidth ?? 800) - 300),
              top: Math.max(popup.y - 220, 10),
            }}
          >
            <div className="p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1">
                  <span
                    className="inline-block px-2 py-0.5 rounded-full text-xs font-medium mb-1"
                    style={{
                      background: TYPE_COLORS[popup.opportunity.type] + '20',
                      color: TYPE_COLORS[popup.opportunity.type],
                    }}
                  >
                    {TYPE_LABELS[popup.opportunity.type]}
                  </span>
                  <h3 className="text-sm font-bold text-[#162E3E] leading-tight">
                    {popup.opportunity.title}
                  </h3>
                </div>
              </div>

              {popup.company && (
                <div className="flex items-center gap-1.5 mb-2">
                  <Building2 className="w-3.5 h-3.5 text-[#162E3E]/40" />
                  <span className="text-xs text-[#162E3E]/60">{popup.company.name}</span>
                </div>
              )}

              <div className="flex items-center gap-1.5 mb-2">
                <MapPin className="w-3.5 h-3.5 text-[#162E3E]/40" />
                <span className="text-xs text-[#162E3E]/60">
                  {popup.opportunity.location.address || popup.opportunity.location.city}
                </span>
              </div>

              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-xs text-[#162E3E]/60">{FORMAT_LABELS[popup.opportunity.workFormat]}</span>
              </div>

              {salary && (
                <div className="flex items-center gap-1.5 mb-3">
                  <Banknote className="w-3.5 h-3.5 text-[#4EACE9]" />
                  <span className="text-xs font-semibold text-[#162E3E]">{salary}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-1 mb-3">
                {popup.opportunity.skills.slice(0, 3).map(skill => (
                  <span key={skill} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#F8FFB4] text-[#162E3E] rounded text-xs">
                    <Tag className="w-2.5 h-2.5" />
                    {skill}
                  </span>
                ))}
              </div>

              <Link
                to={`/opportunity/${popup.opportunity.id}`}
                onClick={() => setPopup(null)}
                className="block w-full text-center py-2 bg-[#4EACE9] hover:bg-[#162E3E] text-white rounded-lg text-xs font-medium transition-all"
              >
                Открыть карточку
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}