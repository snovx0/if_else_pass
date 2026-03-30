import { Heart, MapPin, Clock, Building2, Banknote, Tag, ExternalLink } from 'lucide-react';
import { Link } from 'react-router';
import type { Opportunity, Company } from '../types';
import { useApp } from '../context/AppContext';

const TYPE_LABELS: Record<string, string> = {
  vacancy: 'Вакансия',
  internship: 'Стажировка',
  mentorship: 'Менторство',
  event: 'Мероприятие',
};

const TYPE_COLORS: Record<string, string> = {
  vacancy: 'bg-[#4EACE9]/10 text-[#4EACE9]',
  internship: 'bg-[#F8FFB4] text-[#162E3E]',
  mentorship: 'bg-[#162E3E]/10 text-[#162E3E]',
  event: 'bg-[#E2E5E6] text-[#162E3E]/80',
};

const FORMAT_LABELS: Record<string, string> = {
  office: 'Офис',
  hybrid: 'Гибрид',
  remote: 'Удалённо',
  online: 'Онлайн',
};

const FORMAT_COLORS: Record<string, string> = {
  office: 'bg-white text-[#162E3E] border border-[#E2E5E6]',
  hybrid: 'bg-[#F8FFB4] text-[#162E3E]',
  remote: 'bg-[#4EACE9]/10 text-[#4EACE9]',
  online: 'bg-[#E2E5E6] text-[#162E3E]/80',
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

interface Props {
  opportunity: Opportunity;
  company?: Company;
  compact?: boolean;
}

export function OpportunityCard({ opportunity, company, compact = false }: Props) {
  const { toggleFavoriteOpportunity, isOpportunityFavorited } = useApp();
  const isFav = isOpportunityFavorited(opportunity.id);

  const salary = formatSalary(opportunity.salary);

  if (compact) {
    return (
      <div className="bg-white rounded-xl border border-[#E2E5E6] p-4 hover:border-[#4EACE9] hover:shadow-md transition-all group">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <Link to={`/opportunity/${opportunity.id}`} className="block">
              <h3 className="text-sm font-semibold text-[#162E3E] group-hover:text-[#4EACE9] transition-colors truncate">
                {opportunity.title}
              </h3>
            </Link>
            {company && (
              <p className="text-xs text-[#162E3E]/60 mt-0.5 truncate">{company.name}</p>
            )}
          </div>
          <button
            onClick={() => toggleFavoriteOpportunity(opportunity.id)}
            className="shrink-0 p-1 rounded-lg hover:bg-[#FAFAF8] transition-colors"
          >
            <Heart
              className={`w-4 h-4 ${isFav ? 'fill-red-500 text-red-500' : 'text-[#162E3E]/30'}`}
            />
          </button>
        </div>
        <div className="flex flex-wrap gap-1">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${TYPE_COLORS[opportunity.type]}`}>
            {TYPE_LABELS[opportunity.type]}
          </span>
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${FORMAT_COLORS[opportunity.workFormat]}`}>
            {FORMAT_LABELS[opportunity.workFormat]}
          </span>
          {salary && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-[#4EACE9]/10 text-[#4EACE9]">
              {salary}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E2E5E6] p-5 hover:border-[#4EACE9] hover:shadow-lg transition-all group flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap gap-1.5 mb-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${TYPE_COLORS[opportunity.type]}`}>
              {TYPE_LABELS[opportunity.type]}
            </span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${FORMAT_COLORS[opportunity.workFormat]}`}>
              {FORMAT_LABELS[opportunity.workFormat]}
            </span>
          </div>
          <Link to={`/opportunity/${opportunity.id}`}>
            <h3 className="text-base font-bold text-[#162E3E] group-hover:text-[#4EACE9] transition-colors leading-tight">
              {opportunity.title}
            </h3>
          </Link>
        </div>
        <button
          onClick={() => toggleFavoriteOpportunity(opportunity.id)}
          className="shrink-0 p-2 rounded-xl hover:bg-[#FAFAF8] transition-colors"
        >
          <Heart
            className={`w-5 h-5 ${isFav ? 'fill-red-500 text-red-500' : 'text-[#162E3E]/30'}`}
          />
        </button>
      </div>

      {/* Company */}
      {company && (
        <div className="flex items-center gap-1.5 mb-3">
          <div className="w-5 h-5 rounded bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center">
            <Building2 className="w-3 h-3 text-white" />
          </div>
          <span className="text-sm text-[#162E3E] font-medium">{company.name}</span>
          {company.verified && (
            <span className="text-xs bg-[#4EACE9]/10 text-[#4EACE9] px-1.5 py-0.5 rounded-md">✓ Верифицирован</span>
          )}
        </div>
      )}

      {/* Description */}
      <p className="text-sm text-[#162E3E]/60 line-clamp-2 mb-3 flex-1">
        {opportunity.description.split('\n')[0]}
      </p>

      {/* Details */}
      <div className="space-y-1.5 mb-3">
        {salary && (
          <div className="flex items-center gap-1.5 text-sm">
            <Banknote className="w-4 h-4 text-[#4EACE9] shrink-0" />
            <span className="text-[#162E3E] font-medium">{salary}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5 text-sm">
          <MapPin className="w-4 h-4 text-[#162E3E]/40 shrink-0" />
          <span className="text-[#162E3E]/60">
            {opportunity.location.address || opportunity.location.city}
          </span>
        </div>
        {(opportunity.deadline || opportunity.eventDate) && (
          <div className="flex items-center gap-1.5 text-sm">
            <Clock className="w-4 h-4 text-[#162E3E]/40 shrink-0" />
            <span className="text-[#162E3E]/60">
              {opportunity.eventDate
                ? `Дата: ${new Date(opportunity.eventDate).toLocaleDateString('ru-RU')}`
                : `До ${new Date(opportunity.deadline!).toLocaleDateString('ru-RU')}`}
            </span>
          </div>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1 mb-4">
        {opportunity.skills.slice(0, 4).map(skill => (
          <span key={skill} className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#F8FFB4] text-[#162E3E] rounded-md text-xs">
            <Tag className="w-2.5 h-2.5" />
            {skill}
          </span>
        ))}
        {opportunity.skills.length > 4 && (
          <span className="text-xs text-[#162E3E]/40 px-1 py-0.5">+{opportunity.skills.length - 4}</span>
        )}
      </div>

      {/* Action */}
      <Link
        to={`/opportunity/${opportunity.id}`}
        className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#F8FFB4] hover:bg-[#E2E5E6] text-[#162E3E] rounded-xl text-sm font-medium transition-all"
      >
        Подробнее
        <ExternalLink className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}