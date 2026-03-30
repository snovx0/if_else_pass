import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import {
  MapPin, Clock, Building2, Banknote, Tag, ExternalLink, Heart,
  Send, ArrowLeft, Globe, Mail, CheckCircle, AlertCircle, Calendar,
  Briefcase, Users, Star
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const TYPE_LABELS: Record<string, string> = {
  vacancy: 'Вакансия',
  internship: 'Стажировка',
  mentorship: 'Менторство',
  event: 'Мероприятие',
};
const TYPE_COLORS: Record<string, string> = {
  vacancy: 'bg-[#4EACE9]/10 text-[#4EACE9] border-[#4EACE9]/20',
  internship: 'bg-[#F8FFB4] text-[#162E3E] border-[#E2E5E6]',
  mentorship: 'bg-[#162E3E]/10 text-[#162E3E] border-[#162E3E]/20',
  event: 'bg-[#F8FFB4] text-[#162E3E] border-[#E2E5E6]',
};
const FORMAT_LABELS: Record<string, string> = {
  office: '🏢 Офис',
  hybrid: '🔄 Гибрид',
  remote: '🌍 Удалённо',
  online: '💻 Онлайн',
};
const LEVEL_LABELS: Record<string, string> = {
  intern: 'Стажёр',
  junior: 'Junior',
  middle: 'Middle',
  senior: 'Senior',
};
const EMPLOYMENT_LABELS: Record<string, string> = {
  full: 'Полная занятость',
  part: 'Частичная занятость',
  project: 'Проектная работа',
};

function formatSalary(salary?: any): string {
  if (!salary) return '';
  const { min, max, currency } = salary;
  const cur = currency === 'RUB' ? '₽' : currency;
  if (min && max) return `${min.toLocaleString('ru')} – ${max.toLocaleString('ru')} ${cur}`;
  if (min) return `от ${min.toLocaleString('ru')} ${cur}`;
  if (max) return `до ${max.toLocaleString('ru')} ${cur}`;
  return '';
}

export default function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { opportunities, companies, currentUser, applications, applyToOpportunity, toggleFavoriteOpportunity, isOpportunityFavorited } = useApp();
  const navigate = useNavigate();

  const [showApplyForm, setShowApplyForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applied, setApplied] = useState(false);
  const [applyError, setApplyError] = useState('');

  const opp = opportunities.find(o => o.id === id);
  if (!opp) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <div className="text-center">
          <h2 className="text-xl font-bold text-[#162E3E] mb-2">Карточка не найдена</h2>
          <Link to="/" className="text-[#4EACE9] hover:underline">← На главную</Link>
        </div>
      </div>
    );
  }

  const company = companies.find(c => c.id === opp.companyId);
  const isFav = isOpportunityFavorited(opp.id);
  const salary = formatSalary(opp.salary);

  const userApplication = currentUser
    ? applications.find(a => a.opportunityId === opp.id && a.applicantId === currentUser.id)
    : null;

  const handleApply = () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (userApplication) return;
    setShowApplyForm(true);
  };

  const handleSubmitApplication = () => {
    const success = applyToOpportunity(opp.id, coverLetter);
    if (success) {
      setApplied(true);
      setShowApplyForm(false);
    } else {
      setApplyError('Вы уже откликались на эту позицию');
    }
  };

  const statusLabels: Record<string, { label: string; color: string }> = {
    pending: { label: 'На рассмотрении', color: 'bg-[#F8FFB4] text-[#162E3E] border-[#E2E5E6]' },
    accepted: { label: 'Принят', color: 'bg-[#4EACE9]/10 text-[#4EACE9] border-[#4EACE9]/20' },
    rejected: { label: 'Отклонён', color: 'bg-red-50 text-red-700 border-red-200' },
    reserve: { label: 'В резерве', color: 'bg-[#F8FFB4] text-[#162E3E] border-[#E2E5E6]' },
  };

  const otherOpps = opportunities.filter(o => o.companyId === opp.companyId && o.id !== opp.id && o.status === 'active').slice(0, 3);

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-[#162E3E]/60 hover:text-[#4EACE9] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header card */}
            <div className="bg-white rounded-2xl border border-[#E2E5E6] p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${TYPE_COLORS[opp.type]}`}>
                      {TYPE_LABELS[opp.type]}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white text-[#162E3E] border border-[#E2E5E6]">
                      {FORMAT_LABELS[opp.workFormat]}
                    </span>
                    {opp.level && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[#F8FFB4] text-[#162E3E] border border-[#E2E5E6]">
                        {LEVEL_LABELS[opp.level]}
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl font-black text-[#162E3E] mb-2">{opp.title}</h1>
                  {company && (
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-semibold text-[#162E3E]">{company.name}</span>
                      {company.verified && (
                        <span className="flex items-center gap-1 text-xs bg-[#4EACE9]/10 text-[#4EACE9] px-2 py-0.5 rounded-full border border-[#4EACE9]/20">
                          <CheckCircle className="w-3 h-3" />
                          Верифицирован
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => toggleFavoriteOpportunity(opp.id)}
                  className="p-2.5 rounded-xl border border-[#E2E5E6] hover:border-red-300 hover:bg-red-50 transition-colors"
                >
                  <Heart className={`w-5 h-5 ${isFav ? 'fill-red-500 text-red-500' : 'text-[#162E3E]/40'}`} />
                </button>
              </div>

              {/* Key info grid */}
              <div className="grid grid-cols-2 gap-3">
                {salary && (
                  <div className="flex items-center gap-2 p-3 bg-[#4EACE9]/10 rounded-xl border border-[#4EACE9]/20">
                    <Banknote className="w-4 h-4 text-[#4EACE9]" />
                    <div>
                      <p className="text-xs text-[#4EACE9]">Зарплата</p>
                      <p className="text-sm font-semibold text-[#162E3E]">{salary}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2 p-3 bg-[#F8FFB4] rounded-xl border border-[#E2E5E6]">
                  <MapPin className="w-4 h-4 text-[#162E3E]" />
                  <div>
                    <p className="text-xs text-[#162E3E]/60">Место</p>
                    <p className="text-sm font-semibold text-[#162E3E]">
                      {opp.location.address || opp.location.city}
                    </p>
                  </div>
                </div>
                {opp.employmentType && (
                  <div className="flex items-center gap-2 p-3 bg-[#162E3E]/10 rounded-xl border border-[#162E3E]/20">
                    <Briefcase className="w-4 h-4 text-[#162E3E]" />
                    <div>
                      <p className="text-xs text-[#162E3E]/60">Занятость</p>
                      <p className="text-sm font-semibold text-[#162E3E]">{EMPLOYMENT_LABELS[opp.employmentType]}</p>
                    </div>
                  </div>
                )}
                {(opp.deadline || opp.eventDate) && (
                  <div className="flex items-center gap-2 p-3 bg-[#F8FFB4] rounded-xl border border-[#E2E5E6]">
                    <Calendar className="w-4 h-4 text-[#162E3E]" />
                    <div>
                      <p className="text-xs text-[#162E3E]/60">
                        {opp.eventDate ? 'Дата события' : 'Срок отклика'}
                      </p>
                      <p className="text-sm font-semibold text-[#162E3E]">
                        {new Date(opp.eventDate || opp.deadline!).toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl border border-[#E2E5E6] p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#162E3E] mb-4">Описание</h2>
              <div className="text-[#162E3E]/80 text-sm space-y-3 whitespace-pre-line leading-relaxed">
                {opp.description}
              </div>
            </div>

            {/* Skills / Tags */}
            <div className="bg-white rounded-2xl border border-[#E2E5E6] p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#162E3E] mb-4">Технологии и навыки</h2>
              <div className="flex flex-wrap gap-2">
                {opp.skills.map(skill => (
                  <span key={skill} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F8FFB4] text-[#162E3E] rounded-lg text-sm font-medium border border-[#E2E5E6]">
                    <Tag className="w-3.5 h-3.5" />
                    {skill}
                  </span>
                ))}
                {opp.tags.map(tag => (
                  <span key={tag} className="inline-flex items-center px-3 py-1.5 bg-white text-[#162E3E]/60 rounded-lg text-sm border border-[#E2E5E6]">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Apply form */}
            {showApplyForm && (
              <div className="bg-white rounded-2xl border border-[#4EACE9]/30 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#162E3E] mb-4">Отклик на позицию</h2>
                <textarea
                  value={coverLetter}
                  onChange={e => setCoverLetter(e.target.value)}
                  placeholder="Расскажите о себе и почему вы подходите на эту позицию..."
                  rows={5}
                  className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] resize-none text-[#162E3E]"
                />
                {applyError && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl mt-3">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <p className="text-sm text-red-600">{applyError}</p>
                  </div>
                )}
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => setShowApplyForm(false)}
                    className="px-4 py-2.5 border border-[#E2E5E6] text-[#162E3E] rounded-xl text-sm hover:bg-[#FAFAF8] transition-colors"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={handleSubmitApplication}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-[#4EACE9] to-[#162E3E] hover:from-[#162E3E] hover:to-[#4EACE9] text-white rounded-xl text-sm font-medium transition-all duration-300"
                  >
                    <Send className="w-4 h-4" />
                    Отправить отклик
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Apply button */}
            <div className="bg-white rounded-2xl border border-[#E2E5E6] p-5 shadow-sm">
              {applied || userApplication ? (
                <div className="text-center">
                  <div className="w-12 h-12 bg-[#4EACE9]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-6 h-6 text-[#4EACE9]" />
                  </div>
                  <p className="font-semibold text-[#162E3E] mb-1">Отклик отправлен</p>
                  {userApplication && (
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${statusLabels[userApplication.status].color}`}>
                      {statusLabels[userApplication.status].label}
                    </span>
                  )}
                </div>
              ) : (
                <>
                  <button
                    onClick={handleApply}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#4EACE9] to-[#162E3E] hover:from-[#162E3E] hover:to-[#4EACE9] text-white rounded-xl font-medium transition-all duration-300"
                  >
                    <Send className="w-4 h-4" />
                    {opp.type === 'event' ? 'Зарегистрироваться' : 'Откликнуться'}
                  </button>
                  {!currentUser && (
                    <p className="text-xs text-[#162E3E]/40 text-center mt-2">
                      Войдите, чтобы откликнуться
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Company info */}
            {company && (
              <div className="bg-white rounded-2xl border border-[#E2E5E6] p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#162E3E]">{company.name}</p>
                    <p className="text-xs text-[#162E3E]/60">{company.industry}</p>
                  </div>
                </div>
                <p className="text-sm text-[#162E3E]/70 mb-3 line-clamp-3">{company.description}</p>
                <div className="space-y-2">
                  {company.website && (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-[#4EACE9] hover:underline"
                    >
                      <Globe className="w-4 h-4" />
                      {company.website.replace('https://', '')}
                    </a>
                  )}
                  <div className="flex items-center gap-2 text-sm text-[#162E3E]/60">
                    <Mail className="w-4 h-4 text-[#162E3E]/40" />
                    {opp.contacts}
                  </div>
                </div>
              </div>
            )}

            {/* Publication date */}
            <div className="bg-white rounded-2xl border border-[#E2E5E6] p-4 shadow-sm">
              <p className="text-xs text-[#162E3E]/60">Опубликовано</p>
              <p className="text-sm font-medium text-[#162E3E] mt-0.5">
                {new Date(opp.publishedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>

            {/* More from company */}
            {otherOpps.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#E2E5E6] p-4 shadow-sm">
                <h3 className="text-sm font-semibold text-[#162E3E] mb-3 flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#F8FFB4] fill-[#F8FFB4]" />
                  Ещё от {company?.name}
                </h3>
                <div className="space-y-2">
                  {otherOpps.map(o => (
                    <Link
                      key={o.id}
                      to={`/opportunity/${o.id}`}
                      className="block p-2.5 rounded-lg hover:bg-[#FAFAF8] transition-colors"
                    >
                      <p className="text-sm font-medium text-[#162E3E] hover:text-[#4EACE9] transition-colors">{o.title}</p>
                      <p className="text-xs text-[#162E3E]/40 mt-0.5">{TYPE_LABELS[o.type]} • {FORMAT_LABELS[o.workFormat]}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}