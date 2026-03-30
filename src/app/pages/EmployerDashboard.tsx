import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import {
  Building2, Plus, Edit3, Check, X, Users, Briefcase, BarChart3,
  ChevronDown, ChevronUp, Eye, Search, Filter, Globe, Mail,
  Calendar, MapPin, Tag, AlertCircle, CheckCircle, Clock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Opportunity } from '../types';
import { AVAILABLE_TAGS } from '../data/mockData';

type Tab = 'overview' | 'opportunities' | 'applicants' | 'company';
type OppStatus = 'active' | 'closed' | 'planned';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: 'На рассмотрении', color: 'bg-[#F8FFB4] text-[#162E3E] border-[#E2E5E6]' },
  accepted: { label: 'Принят', color: 'bg-[#4EACE9]/10 text-[#4EACE9] border-[#4EACE9]/20' },
  rejected: { label: 'Отклонён', color: 'bg-red-50 text-red-700 border-red-200' },
  reserve: { label: 'В резерве', color: 'bg-[#F8FFB4] text-[#162E3E] border-[#E2E5E6]' },
};

const TYPE_LABELS: Record<string, string> = {
  vacancy: 'Вакансия', internship: 'Стажировка', mentorship: 'Менторство', event: 'Мероприятие',
};
const FORMAT_LABELS: Record<string, string> = {
  office: 'Офис', hybrid: 'Гибрид', remote: 'Удалённо', online: 'Онлайн',
};

const CITIES = [
  { name: 'Москва', lat: 55.7558, lng: 37.6176 },
  { name: 'Санкт-Петербург', lat: 59.9311, lng: 30.3609 },
  { name: 'Новосибирск', lat: 54.9884, lng: 82.9282 },
  { name: 'Екатеринбург', lat: 56.8389, lng: 60.6057 },
  { name: 'Казань', lat: 55.8304, lng: 49.0661 },
  { name: 'Нижний Новгород', lat: 56.3269, lng: 44.0059 },
];

const EMPTY_OPP: Partial<Opportunity> = {
  title: '',
  description: '',
  type: 'vacancy',
  workFormat: 'hybrid',
  location: { city: 'Москва', lat: 55.7558, lng: 37.6176 },
  tags: [],
  skills: [],
  level: 'junior',
  employmentType: 'full',
  contacts: '',
  status: 'active',
};

export default function EmployerDashboard() {
  const { currentUser, companies, opportunities, applications, applicantProfiles, users,
    createOpportunity, updateOpportunity, updateApplicationStatus, updateCompany } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState<OppStatus | ''>('');
  const [searchApplicants, setSearchApplicants] = useState('');
  const [editingCompany, setEditingCompany] = useState(false);
  const [newOpp, setNewOpp] = useState<Partial<Opportunity>>(EMPTY_OPP);
  const [tagInput, setTagInput] = useState('');

  const company = companies.find(c => c.userId === currentUser?.id);

  const [companyData, setCompanyData] = useState(() => ({
    name: company?.name || '',
    description: company?.description || '',
    industry: company?.industry || '',
    website: company?.website || '',
  }));

  if (!currentUser || currentUser.role !== 'employer') {
    navigate('/login');
    return null;
  }

  const myOpps = opportunities.filter(o => o.companyId === company?.id);

  const myApplications = applications.filter(a =>
    myOpps.some(o => o.id === a.opportunityId)
  );

  const filteredOpps = filterStatus ? myOpps.filter(o => o.status === filterStatus) : myOpps;

  const filteredApplicants = myApplications.filter(a => {
    if (!searchApplicants) return true;
    const user = users.find(u => u.id === a.applicantId);
    const profile = applicantProfiles.find(p => p.userId === a.applicantId);
    const opp = opportunities.find(o => o.id === a.opportunityId);
    const q = searchApplicants.toLowerCase();
    return (
      user?.displayName.toLowerCase().includes(q) ||
      opp?.title.toLowerCase().includes(q) ||
      profile?.skills.some(s => s.toLowerCase().includes(q))
    );
  });

  const handleSaveCompany = () => {
    if (company) {
      updateCompany(company.id, companyData);
      setEditingCompany(false);
    }
  };

  const addTag = (tag: string) => {
    if (tag && !newOpp.tags?.includes(tag)) {
      setNewOpp(p => ({ ...p, tags: [...(p.tags || []), tag] }));
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setNewOpp(p => ({ ...p, tags: (p.tags || []).filter(t => t !== tag) }));
  };

  const handleCreateOpp = () => {
    if (!company || !newOpp.title || !newOpp.description) return;
    createOpportunity({
      ...newOpp,
      companyId: company.id,
    } as Omit<Opportunity, 'id' | 'publishedAt'>);
    setNewOpp(EMPTY_OPP);
    setShowCreateForm(false);
  };

  const tabs = [
    { id: 'overview' as Tab, label: 'Обзор', icon: BarChart3 },
    { id: 'opportunities' as Tab, label: 'Вакансии', icon: Briefcase, count: myOpps.length },
    { id: 'applicants' as Tab, label: 'Соискатели', icon: Users, count: myApplications.length },
    { id: 'company' as Tab, label: 'Компания', icon: Building2 },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header - изменен под новую цветовую гамму */}
        <div className="bg-gradient-to-r from-[#162E3E] to-[#4EACE9] rounded-2xl p-6 mb-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#F8FFB4] rounded-full blur-3xl opacity-10 -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F8FFB4]/20 flex items-center justify-center">
                <Building2 className="w-7 h-7 text-[#F8FFB4]" />
              </div>
              <div>
                <h1 className="text-xl font-black">{company?.name || 'Ваша компания'}</h1>
                <p className="text-white/70 text-sm">{company?.industry}</p>
                {company?.verified ? (
                  <span className="inline-flex items-center gap-1 text-xs bg-[#F8FFB4]/20 text-[#F8FFB4] px-2 py-0.5 rounded-full mt-1">
                    <CheckCircle className="w-3 h-3" /> Верифицирована
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs bg-yellow-400/30 text-yellow-200 px-2 py-0.5 rounded-full mt-1">
                    <Clock className="w-3 h-3" /> Ожидает верификации
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#F8FFB4] text-[#162E3E] rounded-xl font-medium text-sm hover:bg-white transition-all"
            >
              <Plus className="w-4 h-4" />
              Создать вакансию
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-56 shrink-0">
            <div className="bg-white rounded-2xl border border-[#E2E5E6] p-2 space-y-1 shadow-sm">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    activeTab === tab.id ? 'bg-[#162E3E] text-white shadow-md' : 'text-[#162E3E] hover:bg-[#F8FFB4] hover:text-[#162E3E]'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="flex-1 text-left">{tab.label}</span>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className="bg-[#F8FFB4] text-[#162E3E] text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Активных вакансий', value: myOpps.filter(o => o.status === 'active').length, color: 'bg-[#4EACE9]/10 text-[#4EACE9]' },
                    { label: 'Всего откликов', value: myApplications.length, color: 'bg-[#F8FFB4] text-[#162E3E]' },
                    { label: 'Принято кандидатов', value: myApplications.filter(a => a.status === 'accepted').length, color: 'bg-[#4EACE9]/10 text-[#4EACE9]' },
                  ].map(stat => (
                    <div key={stat.label} className={`rounded-2xl p-5 ${stat.color} border border-[#E2E5E6] bg-white shadow-sm`}>
                      <p className="text-3xl font-black">{stat.value}</p>
                      <p className="text-sm mt-1 opacity-70">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* Recent applications */}
                <div className="bg-white rounded-2xl border border-[#E2E5E6] p-5 shadow-sm">
                  <h3 className="font-bold text-[#162E3E] mb-4">Последние отклики</h3>
                  {myApplications.slice(0, 5).length === 0 ? (
                    <p className="text-sm text-[#162E3E]/40 text-center py-6">Откликов пока нет</p>
                  ) : (
                    <div className="space-y-3">
                      {myApplications.slice(0, 5).map(app => {
                        const opp = opportunities.find(o => o.id === app.opportunityId);
                        const user = users.find(u => u.id === app.applicantId);
                        return (
                          <div key={app.id} className="flex items-center justify-between p-3 bg-[#FAFAF8] rounded-xl">
                            <div>
                              <p className="text-sm font-medium text-[#162E3E]">{user?.displayName}</p>
                              <p className="text-xs text-[#162E3E]/60">{opp?.title}</p>
                            </div>
                            <span className={`text-xs px-2.5 py-1 rounded-full border ${STATUS_CONFIG[app.status].color}`}>
                              {STATUS_CONFIG[app.status].label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Opportunities tab */}
            {activeTab === 'opportunities' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-2">
                    {(['', 'active', 'planned', 'closed'] as const).map(s => (
                      <button
                        key={s}
                        onClick={() => setFilterStatus(s as any)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          filterStatus === s ? 'bg-[#4EACE9] text-white shadow-md' : 'bg-white text-[#162E3E] border border-[#E2E5E6] hover:bg-[#F8FFB4]'
                        }`}
                      >
                        {s === '' ? 'Все' : s === 'active' ? 'Активные' : s === 'planned' ? 'Запланированные' : 'Закрытые'}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#4EACE9] text-white rounded-xl text-sm font-medium hover:bg-[#162E3E] transition-all"
                  >
                    <Plus className="w-4 h-4" /> Создать
                  </button>
                </div>

                {filteredOpps.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E2E5E6] py-16 text-center shadow-sm">
                    <Briefcase className="w-10 h-10 text-[#E2E5E6] mx-auto mb-3" />
                    <p className="text-[#162E3E]/60">Нет вакансий</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredOpps.map(opp => {
                      const oppApps = applications.filter(a => a.opportunityId === opp.id);
                      return (
                        <div key={opp.id} className="bg-white rounded-2xl border border-[#E2E5E6] p-5 shadow-sm hover:shadow-md transition-all">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className="text-xs bg-[#F8FFB4] text-[#162E3E] px-2 py-0.5 rounded-md">{TYPE_LABELS[opp.type]}</span>
                                <span className={`text-xs px-2 py-0.5 rounded-md ${
                                  opp.status === 'active' ? 'bg-[#4EACE9]/10 text-[#4EACE9]' :
                                  opp.status === 'planned' ? 'bg-[#F8FFB4] text-[#162E3E]' :
                                  'bg-[#E2E5E6] text-[#162E3E]/60'
                                }`}>
                                  {opp.status === 'active' ? 'Активна' : opp.status === 'planned' ? 'Запланирована' : 'Закрыта'}
                                </span>
                              </div>
                              <Link to={`/opportunity/${opp.id}`} className="font-bold text-[#162E3E] hover:text-[#4EACE9] transition-colors">
                                {opp.title}
                              </Link>
                              <div className="flex items-center gap-3 mt-1 text-xs text-[#162E3E]/60">
                                <span>{FORMAT_LABELS[opp.workFormat]}</span>
                                <span>•</span>
                                <span>{opp.location.city}</span>
                                {oppApps.length > 0 && (
                                  <>
                                    <span>•</span>
                                    <span>{oppApps.length} откликов</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                value={opp.status}
                                onChange={e => updateOpportunity(opp.id, { status: e.target.value as any })}
                                className="text-xs px-2 py-1.5 border border-[#E2E5E6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E] bg-white"
                              >
                                <option value="active">Активна</option>
                                <option value="planned">Запланирована</option>
                                <option value="closed">Закрыта</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Applicants tab */}
            {activeTab === 'applicants' && (
              <div>
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#162E3E]/40" />
                    <input
                      type="text"
                      placeholder="Поиск по имени, вакансии, навыкам..."
                      value={searchApplicants}
                      onChange={e => setSearchApplicants(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                    />
                  </div>
                </div>

                {filteredApplicants.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E2E5E6] py-16 text-center shadow-sm">
                    <Users className="w-10 h-10 text-[#E2E5E6] mx-auto mb-3" />
                    <p className="text-[#162E3E]/60">Откликов пока нет</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredApplicants.map(app => {
                      const user = users.find(u => u.id === app.applicantId);
                      const profile = applicantProfiles.find(p => p.userId === app.applicantId);
                      const opp = opportunities.find(o => o.id === app.opportunityId);
                      return (
                        <div key={app.id} className="bg-white rounded-2xl border border-[#E2E5E6] p-5 shadow-sm hover:shadow-md transition-all">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center text-white font-bold shrink-0">
                                {user?.displayName[0]}
                              </div>
                              <div>
                                <p className="font-semibold text-[#162E3E]">{user?.displayName}</p>
                                {profile && (
                                  <p className="text-xs text-[#162E3E]/60">{profile.university}</p>
                                )}
                                <p className="text-sm text-[#4EACE9] mt-0.5">→ {opp?.title}</p>
                                {profile && profile.skills.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {profile.skills.slice(0, 4).map(s => (
                                      <span key={s} className="text-xs bg-[#F8FFB4] text-[#162E3E] px-2 py-0.5 rounded-md">{s}</span>
                                    ))}
                                  </div>
                                )}
                                {app.coverLetter && (
                                  <p className="text-xs text-[#162E3E]/40 mt-2 italic line-clamp-2">"{app.coverLetter}"</p>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <span className={`text-xs px-2.5 py-1 rounded-full border ${STATUS_CONFIG[app.status].color}`}>
                                {STATUS_CONFIG[app.status].label}
                              </span>
                              <select
                                value={app.status}
                                onChange={e => updateApplicationStatus(app.id, e.target.value as any)}
                                className="text-xs px-2 py-1.5 border border-[#E2E5E6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E] bg-white"
                              >
                                <option value="pending">На рассмотрении</option>
                                <option value="accepted">Принять</option>
                                <option value="reserve">В резерв</option>
                                <option value="rejected">Отклонить</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Company tab */}
            {activeTab === 'company' && (
              <div className="bg-white rounded-2xl border border-[#E2E5E6] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-[#162E3E]">Информация о компании</h2>
                  {!editingCompany ? (
                    <button onClick={() => setEditingCompany(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-[#F8FFB4] text-[#162E3E] rounded-xl text-sm font-medium hover:bg-[#E2E5E6] transition-all">
                      <Edit3 className="w-4 h-4" /> Редактировать
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button onClick={() => setEditingCompany(false)} className="px-3 py-2 border border-[#E2E5E6] text-[#162E3E] rounded-xl text-sm hover:bg-[#FAFAF8]">Отмена</button>
                      <button onClick={handleSaveCompany} className="flex items-center gap-1.5 px-4 py-2 bg-[#4EACE9] text-white rounded-xl text-sm font-medium hover:bg-[#162E3E] transition-all">
                        <Check className="w-4 h-4" /> Сохранить
                      </button>
                    </div>
                  )}
                </div>

                {!editingCompany ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-[#162E3E]/60">Название</p>
                      <p className="text-sm font-semibold text-[#162E3E] mt-0.5">{company?.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#162E3E]/60">Сфера деятельности</p>
                      <p className="text-sm text-[#162E3E] mt-0.5">{company?.industry}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#162E3E]/60">Описание</p>
                      <p className="text-sm text-[#162E3E] mt-0.5">{company?.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#162E3E]/40" />
                      <a href={company?.website} target="_blank" className="text-sm text-[#4EACE9] hover:underline">{company?.website}</a>
                    </div>
                    {company?.verified ? (
                      <div className="flex items-center gap-2 p-3 bg-[#4EACE9]/10 rounded-xl border border-[#4EACE9]/20">
                        <CheckCircle className="w-4 h-4 text-[#4EACE9]" />
                        <p className="text-sm text-[#4EACE9]">Компания верифицирована</p>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 p-3 bg-[#F8FFB4] rounded-xl border border-[#E2E5E6]">
                        <AlertCircle className="w-4 h-4 text-[#162E3E]" />
                        <p className="text-sm text-[#162E3E]">Ожидает верификации куратором</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {[
                      { key: 'name', label: 'Название' },
                      { key: 'industry', label: 'Сфера деятельности' },
                      { key: 'website', label: 'Сайт' },
                    ].map(field => (
                      <div key={field.key}>
                        <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">{field.label}</label>
                        <input
                          value={(companyData as any)[field.key]}
                          onChange={e => setCompanyData(p => ({ ...p, [field.key]: e.target.value }))}
                          className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                        />
                      </div>
                    ))}
                    <div>
                      <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Описание</label>
                      <textarea
                        value={companyData.description}
                        onChange={e => setCompanyData(p => ({ ...p, description: e.target.value }))}
                        rows={4}
                        className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] resize-none text-[#162E3E]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create opportunity modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-[#E2E5E6] px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-lg font-bold text-[#162E3E]">Создать вакансию / мероприятие</h2>
              <button onClick={() => setShowCreateForm(false)} className="p-2 hover:bg-[#FAFAF8] rounded-xl">
                <X className="w-5 h-5 text-[#162E3E]/60" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Название *</label>
                <input
                  value={newOpp.title || ''}
                  onChange={e => setNewOpp(p => ({ ...p, title: e.target.value }))}
                  placeholder="Frontend-разработчик React"
                  className="w-full px-3 py-2.5 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Тип</label>
                  <select value={newOpp.type} onChange={e => setNewOpp(p => ({ ...p, type: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]">
                    <option value="vacancy">Вакансия</option>
                    <option value="internship">Стажировка</option>
                    <option value="mentorship">Менторство</option>
                    <option value="event">Мероприятие</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Формат</label>
                  <select value={newOpp.workFormat} onChange={e => setNewOpp(p => ({ ...p, workFormat: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]">
                    <option value="office">Офис</option>
                    <option value="hybrid">Гибрид</option>
                    <option value="remote">Удалённо</option>
                    <option value="online">Онлайн</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Город</label>
                  <select
                    value={newOpp.location?.city || 'Москва'}
                    onChange={e => {
                      const city = CITIES.find(c => c.name === e.target.value);
                      if (city) setNewOpp(p => ({ ...p, location: { city: city.name, lat: city.lat, lng: city.lng } }));
                    }}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]">
                    {CITIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Уровень</label>
                  <select value={newOpp.level || 'junior'} onChange={e => setNewOpp(p => ({ ...p, level: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]">
                    <option value="intern">Стажёр</option>
                    <option value="junior">Junior</option>
                    <option value="middle">Middle</option>
                    <option value="senior">Senior</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Зарплата от (₽)</label>
                  <input
                    type="number"
                    placeholder="60000"
                    value={newOpp.salary?.min || ''}
                    onChange={e => setNewOpp(p => ({ ...p, salary: { ...p.salary, min: parseInt(e.target.value) || 0, currency: 'RUB' } }))}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Зарплата до (₽)</label>
                  <input
                    type="number"
                    placeholder="100000"
                    value={newOpp.salary?.max || ''}
                    onChange={e => setNewOpp(p => ({ ...p, salary: { ...p.salary, max: parseInt(e.target.value) || 0, currency: 'RUB' } }))}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Описание *</label>
                <textarea
                  value={newOpp.description || ''}
                  onChange={e => setNewOpp(p => ({ ...p, description: e.target.value }))}
                  rows={5}
                  placeholder="Описание вакансии, требования, обязанности..."
                  className="w-full px-3 py-2.5 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] resize-none text-[#162E3E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Контакты</label>
                <input
                  value={newOpp.contacts || ''}
                  onChange={e => setNewOpp(p => ({ ...p, contacts: e.target.value }))}
                  placeholder="hr@company.ru"
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Теги</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {(newOpp.tags || []).map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#F8FFB4] text-[#162E3E] rounded-lg text-xs">
                      {tag}
                      <button onClick={() => removeTag(tag)}><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(tagInput); } }}
                    list="tags-list"
                    placeholder="Добавить тег..."
                    className="flex-1 px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                  />
                  <button onClick={() => addTag(tagInput)} className="px-3 py-2 bg-[#F8FFB4] text-[#162E3E] rounded-lg text-sm hover:bg-[#E2E5E6] transition-all">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <datalist id="tags-list">
                  {AVAILABLE_TAGS.map(t => <option key={t} value={t} />)}
                </datalist>
              </div>
            </div>
            <div className="sticky bottom-0 bg-white border-t border-[#E2E5E6] px-6 py-4 flex gap-3 rounded-b-2xl">
              <button onClick={() => setShowCreateForm(false)} className="px-4 py-2.5 border border-[#E2E5E6] text-[#162E3E] rounded-xl text-sm hover:bg-[#FAFAF8] transition-all">
                Отмена
              </button>
              <button
                onClick={handleCreateOpp}
                disabled={!newOpp.title || !newOpp.description}
                className="flex-1 py-2.5 bg-[#4EACE9] hover:bg-[#162E3E] text-white rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Опубликовать
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}