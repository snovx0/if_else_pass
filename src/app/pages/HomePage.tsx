import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { Map, List, Sparkles, TrendingUp, Users, Building2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FilterBar, type Filters } from '../components/FilterBar';
import { OpportunityCard } from '../components/OpportunityCard';
import { MapView } from '../components/MapView';
import type { Opportunity } from '../types';

const INITIAL_FILTERS: Filters = {
  search: '',
  type: '',
  workFormat: '',
  salaryMin: '',
  salaryMax: '',
  skills: [],
  level: '',
};

export default function HomePage() {
  const { opportunities, companies } = useApp();
  const [view, setView] = useState<'map' | 'list'>('list');
  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const typeFromUrl = searchParams.get('type');
    if (typeFromUrl && (typeFromUrl === 'event' || typeFromUrl === 'mentorship')) {
      setFilters(prev => ({ ...prev, type: typeFromUrl }));
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    return opportunities.filter(opp => {
      if (opp.status !== 'active') return false;

      if (filters.search) {
        const q = filters.search.toLowerCase();
        const company = companies.find(c => c.id === opp.companyId);
        const matchTitle = opp.title.toLowerCase().includes(q);
        const matchCompany = company?.name.toLowerCase().includes(q);
        const matchSkills = opp.skills.some(s => s.toLowerCase().includes(q));
        const matchCity = opp.location.city.toLowerCase().includes(q);
        if (!matchTitle && !matchCompany && !matchSkills && !matchCity) return false;
      }

      if (filters.type && opp.type !== filters.type) return false;
      if (filters.workFormat && opp.workFormat !== filters.workFormat) return false;
      if (filters.level && opp.level !== filters.level) return false;

      if (filters.salaryMin) {
        const min = parseInt(filters.salaryMin);
        if (!opp.salary || (opp.salary.max ?? 0) < min) return false;
      }

      if (filters.skills.length > 0) {
        const hasAllSkills = filters.skills.every(skill =>
          opp.skills.some(s => s.toLowerCase() === skill.toLowerCase()) ||
          opp.tags.some(t => t.toLowerCase() === skill.toLowerCase())
        );
        if (!hasAllSkills) return false;
      }

      return true;
    });
  }, [opportunities, companies, filters]);

  const stats = [
    { label: 'Вакансий и стажировок', value: opportunities.filter(o => o.type === 'vacancy' || o.type === 'internship').length, icon: TrendingUp },
    { label: 'Мероприятий', value: opportunities.filter(o => o.type === 'event').length, icon: Sparkles },
    { label: 'Менторских программ', value: opportunities.filter(o => o.type === 'mentorship').length, icon: Users },
    { label: 'Верифицированных компаний', value: companies.filter(c => c.verified).length, icon: Building2 },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8] font-primary">
      {/* Hero - полностью изменен под новую цветовую гамму */}
      <div className="bg-gradient-to-br from-[#162E3E] via-[#4EACE9] to-[#4EACE9] text-white relative overflow-hidden">
        {/* Декоративные элементы */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#F8FFB4] rounded-full blur-3xl opacity-10 -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#F8FFB4] rounded-full blur-3xl opacity-5 translate-y-1/2 -translate-x-1/2"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-[#F8FFB4] rounded-full blur-3xl opacity-5 -translate-x-1/2 -translate-y-1/2"></div>
        
        <div className="max-w-7xl mx-auto px-4 py-12 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="max-w-2xl flex-1">
              <div className="inline-flex items-center gap-2 bg-[#F8FFB4]/20 backdrop-blur-sm rounded-full px-3 py-1 text-sm mb-4 border border-[#F8FFB4]/30">
                <Sparkles className="w-3.5 h-3.5 text-[#F8FFB4]" />
                <span className="text-[#F8FFB4] font-medium">Платформа для IT-карьеры</span>
              </div>
              <h1 className="text-4xl font-black mb-3 leading-tight">
                Найди свой старт в IT
              </h1>
              <p className="text-lg text-white/80 mb-8">
                Вакансии, стажировки, менторство и карьерные мероприятия от ведущих IT-компаний. Строй карьеру с нуля вместе с Трамплином.
              </p>
            </div>
            
            {/* Новая кнопка справа */}
            <a
              href="https://i.moscow/auth/en/ext_login"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#F8FFB4] hover:bg-white text-[#162E3E] font-semibold py-3 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-5 h-5" />
              Проверь свои знания
            </a>
          </div>

          {/* Stats с новыми цветами */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-all">
                <div className="flex items-center gap-2 mb-1">
                  <stat.icon className="w-4 h-4 text-[#F8FFB4]" />
                  <span className="text-2xl font-black">{stat.value}</span>
                </div>
                <p className="text-sm text-white/70">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Filters */}
        <div className="mb-4">
          <FilterBar filters={filters} onChange={setFilters} />
        </div>

        {/* View toggle + results count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-[#162E3E]/60">
            Найдено: <span className="font-semibold text-[#162E3E]">{filtered.length}</span> результатов
          </p>
          <div className="flex items-center bg-white rounded-xl p-1 gap-1 border border-[#E2E5E6] shadow-sm">
            <button
              onClick={() => setView('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                view === 'list'
                  ? 'bg-[#162E3E] text-white shadow-md'
                  : 'text-[#162E3E] hover:bg-[#F8FFB4] hover:text-[#162E3E]'
              }`}
            >
              <List className="w-4 h-4" />
              Список
            </button>
            <button
              onClick={() => setView('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                view === 'map'
                  ? 'bg-[#162E3E] text-white shadow-md'
                  : 'text-[#162E3E] hover:bg-[#F8FFB4] hover:text-[#162E3E]'
              }`}
            >
              <Map className="w-4 h-4" />
              Карта
            </button>
          </div>
        </div>

        {/* Views */}
        {view === 'list' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.length === 0 ? (
              <div className="col-span-full py-20 text-center">
                <div className="w-16 h-16 bg-[#E2E5E6] rounded-full flex items-center justify-center mx-auto mb-4">
                  <List className="w-8 h-8 text-[#162E3E]/40" />
                </div>
                <h3 className="text-[#162E3E]/60 font-medium mb-2">Ничего не найдено</h3>
                <p className="text-sm text-[#162E3E]/40">Попробуйте изменить фильтры или поисковый запрос</p>
              </div>
            ) : (
              filtered.map(opp => (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  company={companies.find(c => c.id === opp.companyId)}
                />
              ))
            )}
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden border border-[#E2E5E6] shadow-sm" style={{ height: '600px' }}>
            <MapView opportunities={filtered} />
          </div>
        )}
      </div>
    </div>
  );
}