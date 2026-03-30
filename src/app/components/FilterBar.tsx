import { useState } from 'react';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';

export interface Filters {
  search: string;
  type: string;
  workFormat: string;
  salaryMin: string;
  salaryMax: string;
  skills: string[];
  level: string;
}

const INITIAL_FILTERS: Filters = {
  search: '',
  type: '',
  workFormat: '',
  salaryMin: '',
  salaryMax: '',
  skills: [],
  level: '',
};

const POPULAR_SKILLS = [
  'React', 'Python', 'Java', 'Kotlin', 'Swift', 'TypeScript',
  'Docker', 'SQL', 'Machine Learning', 'Go',
];

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function FilterBar({ filters, onChange }: Props) {
  const [expanded, setExpanded] = useState(false);
  const activeCount = [
    filters.type, filters.workFormat, filters.salaryMin, filters.salaryMax, filters.level,
    ...filters.skills,
  ].filter(Boolean).length;

  const update = (key: keyof Filters, value: any) => {
    onChange({ ...filters, [key]: value });
  };

  const toggleSkill = (skill: string) => {
    const has = filters.skills.includes(skill);
    update('skills', has ? filters.skills.filter(s => s !== skill) : [...filters.skills, skill]);
  };

  const reset = () => onChange(INITIAL_FILTERS);

  return (
    <div className="bg-white rounded-2xl border border-[#E2E5E6] shadow-sm overflow-hidden">
      {/* Main search bar */}
      <div className="flex items-center gap-3 p-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#162E3E]/40" />
          <input
            type="text"
            placeholder="Поиск по вакансиям, навыкам, компаниям..."
            value={filters.search}
            onChange={e => update('search', e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-[#FAFAF8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] focus:bg-white transition-all text-[#162E3E] border border-[#E2E5E6]"
          />
          {filters.search && (
            <button
              onClick={() => update('search', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5 text-[#162E3E]/40 hover:text-[#4EACE9]" />
            </button>
          )}
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
            expanded || activeCount > 0
              ? 'bg-[#162E3E] text-white shadow-md'
              : 'bg-white text-[#162E3E] border border-[#E2E5E6] hover:bg-[#F8FFB4] hover:border-[#F8FFB4]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Фильтры</span>
          {activeCount > 0 && (
            <span className="bg-[#F8FFB4] text-[#162E3E] text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
        </button>

        {activeCount > 0 && (
          <button
            onClick={reset}
            className="px-3 py-2.5 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors"
          >
            Сбросить
          </button>
        )}
      </div>

      {/* Expanded filters */}
      {expanded && (
        <div className="border-t border-[#E2E5E6] p-4 space-y-4 bg-[#FAFAF8]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Type */}
            <div>
              <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Тип</label>
              <select
                value={filters.type}
                onChange={e => update('type', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
              >
                <option value="">Все типы</option>
                <option value="vacancy">Вакансия</option>
                <option value="internship">Стажировка</option>
                <option value="mentorship">Менторство</option>
                <option value="event">Мероприятие</option>
              </select>
            </div>

            {/* Format */}
            <div>
              <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Формат</label>
              <select
                value={filters.workFormat}
                onChange={e => update('workFormat', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
              >
                <option value="">Любой</option>
                <option value="office">Офис</option>
                <option value="hybrid">Гибрид</option>
                <option value="remote">Удалённо</option>
                <option value="online">Онлайн</option>
              </select>
            </div>

            {/* Salary min */}
            <div>
              <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Зарплата от</label>
              <input
                type="number"
                placeholder="50 000"
                value={filters.salaryMin}
                onChange={e => update('salaryMin', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
              />
            </div>

            {/* Level */}
            <div>
              <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Уровень</label>
              <select
                value={filters.level}
                onChange={e => update('level', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
              >
                <option value="">Любой</option>
                <option value="intern">Стажёр</option>
                <option value="junior">Junior</option>
                <option value="middle">Middle</option>
                <option value="senior">Senior</option>
              </select>
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-xs font-medium text-[#162E3E]/60 mb-2">Технологии</label>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_SKILLS.map(skill => (
                <button
                  key={skill}
                  onClick={() => toggleSkill(skill)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    filters.skills.includes(skill)
                      ? 'bg-[#4EACE9] text-white shadow-sm'
                      : 'bg-white text-[#162E3E] border border-[#E2E5E6] hover:bg-[#F8FFB4] hover:border-[#F8FFB4]'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}