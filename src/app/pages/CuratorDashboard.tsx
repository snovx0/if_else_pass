import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import {
  Shield, Users, Building2, Briefcase, CheckCircle, XCircle, Clock,
  Search, Edit3, Check, X, AlertCircle, UserPlus, Eye, Trash2, BarChart3,
  Mail, Globe, Tag, ChevronRight, Settings
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { User } from '../types';

type Tab = 'overview' | 'companies' | 'applicants' | 'opportunities' | 'curators';

export default function CuratorDashboard() {
  const {
    currentUser, users, companies, opportunities, applications,
    applicantProfiles, verifyCompany, updateOpportunity,
    updateApplicantProfile, createCurator
  } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [search, setSearch] = useState('');
  const [newCurator, setNewCurator] = useState({ email: '', displayName: '', password: '' });
  const [curatorError, setCuratorError] = useState('');
  const [curatorSuccess, setCuratorSuccess] = useState('');
  const [editingOpp, setEditingOpp] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});

  if (!currentUser || currentUser.role !== 'curator') {
    navigate('/login');
    return null;
  }

  const curators = users.filter(u => u.role === 'curator');
  const employers = users.filter(u => u.role === 'employer');
  const applicants = users.filter(u => u.role === 'applicant');

  const pendingCompanies = companies.filter(c => !c.verified);
  const verifiedCompanies = companies.filter(c => c.verified);

  const filteredCompanies = companies.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );
  const filteredOpps = opportunities.filter(o =>
    o.title.toLowerCase().includes(search.toLowerCase())
  );
  const filteredApplicants = applicantProfiles.filter(p => {
    const user = users.find(u => u.id === p.userId);
    return user?.displayName.toLowerCase().includes(search.toLowerCase()) ||
      p.university.toLowerCase().includes(search.toLowerCase());
  });

  const handleCreateCurator = () => {
    setCuratorError('');
    setCuratorSuccess('');
    if (!newCurator.email || !newCurator.displayName || !newCurator.password) {
      setCuratorError('Заполните все поля');
      return;
    }
    const success = createCurator(newCurator.email, newCurator.displayName, newCurator.password);
    if (success) {
      setCuratorSuccess(`Куратор ${newCurator.displayName} создан`);
      setNewCurator({ email: '', displayName: '', password: '' });
    } else {
      setCuratorError('Email уже используется');
    }
  };

  const startEditOpp = (opp: any) => {
    setEditingOpp(opp.id);
    setEditData({ title: opp.title, status: opp.status, description: opp.description });
  };

  const saveEditOpp = (id: string) => {
    updateOpportunity(id, editData);
    setEditingOpp(null);
  };

  const stats = [
    { label: 'Соискателей', value: applicants.length, icon: Users, color: 'bg-[#4EACE9]/10 text-[#4EACE9]' },
    { label: 'Работодателей', value: employers.length, icon: Building2, color: 'bg-[#F8FFB4] text-[#162E3E]' },
    { label: 'Вакансий и событий', value: opportunities.length, icon: Briefcase, color: 'bg-[#4EACE9]/10 text-[#4EACE9]' },
    { label: 'Откликов', value: applications.length, icon: CheckCircle, color: 'bg-[#4EACE9]/10 text-[#4EACE9]' },
    { label: 'На верификации', value: pendingCompanies.length, icon: Clock, color: pendingCompanies.length > 0 ? 'bg-red-100 text-red-600' : 'bg-[#E2E5E6] text-[#162E3E]' },
    { label: 'Кураторов', value: curators.length, icon: Shield, color: 'bg-[#F8FFB4] text-[#162E3E]' },
  ];

  const tabs = [
    { id: 'overview' as Tab, label: 'Обзор', icon: BarChart3 },
    { id: 'companies' as Tab, label: 'Компании', icon: Building2, badge: pendingCompanies.length || 0 },
    { id: 'applicants' as Tab, label: 'Соискатели', icon: Users },
    { id: 'opportunities' as Tab, label: 'Карточки', icon: Briefcase },
    { id: 'curators' as Tab, label: 'Кураторы', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header - изменен под новую цветовую гамму */}
        <div className="bg-gradient-to-r from-[#162E3E] to-[#4EACE9] rounded-2xl p-6 mb-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#F8FFB4] rounded-full blur-3xl opacity-10 -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-[#F8FFB4]/20 flex items-center justify-center">
              <Shield className="w-7 h-7 text-[#F8FFB4]" />
            </div>
            <div>
              <h1 className="text-xl font-black">Панель куратора</h1>
              <p className="text-white/70 text-sm">{currentUser.displayName} · {currentUser.isAdmin ? 'Администратор' : 'Куратор'}</p>
              {pendingCompanies.length > 0 && (
                <div className="inline-flex items-center gap-1.5 mt-1 bg-red-500/30 text-red-200 text-xs px-2.5 py-1 rounded-full">
                  <AlertCircle className="w-3 h-3" />
                  {pendingCompanies.length} компани{pendingCompanies.length === 1 ? 'я' : 'и'} ожидают верификации
                </div>
              )}
            </div>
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
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="bg-red-100 text-red-600 text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {tab.badge}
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
                  {stats.map(stat => (
                    <div key={stat.label} className={`rounded-2xl p-5 ${stat.color} border border-[#E2E5E6] bg-white shadow-sm`}>
                      <div className="flex items-center gap-2 mb-1">
                        <stat.icon className="w-5 h-5 opacity-70" />
                        <span className="text-3xl font-black">{stat.value}</span>
                      </div>
                      <p className="text-sm opacity-70">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* Pending verifications */}
                {pendingCompanies.length > 0 && (
                  <div className="bg-white rounded-2xl border border-red-200 p-5 shadow-sm">
                    <h3 className="font-bold text-[#162E3E] mb-3 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      Ожидают верификации
                    </h3>
                    <div className="space-y-2">
                      {pendingCompanies.map(company => (
                        <div key={company.id} className="flex items-center justify-between p-3 bg-red-50 rounded-xl">
                          <div>
                            <p className="font-medium text-[#162E3E]">{company.name}</p>
                            <p className="text-xs text-[#162E3E]/60">{company.industry}</p>
                            {company.inn && <p className="text-xs text-[#162E3E]/40">ИНН: {company.inn}</p>}
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => verifyCompany(company.id, true)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-[#4EACE9] text-white rounded-lg text-xs font-medium hover:bg-[#162E3E] transition-all"
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> Верифицировать
                            </button>
                            <button
                              onClick={() => verifyCompany(company.id, false)}
                              className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent activity */}
                <div className="bg-white rounded-2xl border border-[#E2E5E6] p-5 shadow-sm">
                  <h3 className="font-bold text-[#162E3E] mb-3">Последние вакансии</h3>
                  <div className="space-y-2">
                    {opportunities.slice(0, 5).map(opp => {
                      const company = companies.find(c => c.id === opp.companyId);
                      return (
                        <div key={opp.id} className="flex items-center justify-between p-3 bg-[#FAFAF8] rounded-xl">
                          <div>
                            <p className="text-sm font-medium text-[#162E3E]">{opp.title}</p>
                            <p className="text-xs text-[#162E3E]/60">{company?.name}</p>
                          </div>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            opp.status === 'active' ? 'bg-[#4EACE9]/10 text-[#4EACE9]' :
                            opp.status === 'planned' ? 'bg-[#F8FFB4] text-[#162E3E]' :
                            'bg-[#E2E5E6] text-[#162E3E]/60'
                          }`}>
                            {opp.status === 'active' ? 'Активна' : opp.status === 'planned' ? 'Запланирована' : 'Закрыта'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Companies */}
            {activeTab === 'companies' && (
              <div>
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#162E3E]/40" />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                      placeholder="Поиск по названию..."
                      className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]" />
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredCompanies.map(company => {
                    const owner = users.find(u => u.id === company.userId);
                    return (
                      <div key={company.id} className={`bg-white rounded-2xl border p-5 shadow-sm ${!company.verified ? 'border-orange-200' : 'border-[#E2E5E6]'}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <p className="font-bold text-[#162E3E]">{company.name}</p>
                              {company.verified ? (
                                <span className="inline-flex items-center gap-1 text-xs bg-[#4EACE9]/10 text-[#4EACE9] px-2 py-0.5 rounded-full border border-[#4EACE9]/20">
                                  <CheckCircle className="w-3 h-3" /> Верифицирована
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full border border-orange-200">
                                  <Clock className="w-3 h-3" /> Ожидает
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-[#162E3E]/60">{company.industry}</p>
                            <p className="text-xs text-[#162E3E]/40 mt-1">{company.description.slice(0, 80)}...</p>
                            {company.inn && (
                              <p className="text-xs text-[#162E3E]/40 mt-1">ИНН: {company.inn}</p>
                            )}
                            {owner && (
                              <p className="text-xs text-[#162E3E]/40">Владелец: {owner.displayName} · {owner.email}</p>
                            )}
                          </div>
                          <div className="flex flex-col gap-2 shrink-0">
                            {!company.verified ? (
                              <button
                                onClick={() => verifyCompany(company.id, true)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#4EACE9] text-white rounded-lg text-xs font-medium hover:bg-[#162E3E] transition-all"
                              >
                                <CheckCircle className="w-3.5 h-3.5" /> Верифицировать
                              </button>
                            ) : (
                              <button
                                onClick={() => verifyCompany(company.id, false)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F8FFB4] text-[#162E3E] rounded-lg text-xs font-medium hover:bg-[#E2E5E6] transition-all border border-[#E2E5E6]"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Снять верификацию
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Applicants */}
            {activeTab === 'applicants' && (
              <div>
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#162E3E]/40" />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                      placeholder="Поиск по имени, вузу..."
                      className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]" />
                  </div>
                </div>
                <div className="space-y-3">
                  {filteredApplicants.map(profile => {
                    const user = users.find(u => u.id === profile.userId);
                    const userApps = applications.filter(a => a.applicantId === profile.userId);
                    return (
                      <div key={profile.userId} className="bg-white rounded-2xl border border-[#E2E5E6] p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center text-white font-bold shrink-0">
                              {profile.firstName[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-[#162E3E]">{profile.firstName} {profile.lastName}</p>
                              <p className="text-sm text-[#162E3E]/60">{profile.university} {profile.course ? `· ${profile.course} курс` : ''}</p>
                              <p className="text-xs text-[#162E3E]/40">{user?.email}</p>
                              <div className="flex flex-wrap gap-1 mt-2">
                                {profile.skills.slice(0, 4).map(s => (
                                  <span key={s} className="text-xs bg-[#F8FFB4] text-[#162E3E] px-2 py-0.5 rounded-md">{s}</span>
                                ))}
                              </div>
                              <p className="text-xs text-[#162E3E]/40 mt-1">{userApps.length} откликов</p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              profile.privacy.showProfile ? 'bg-[#4EACE9]/10 text-[#4EACE9]' : 'bg-[#E2E5E6] text-[#162E3E]/60'
                            }`}>
                              {profile.privacy.showProfile ? '👁 Открытый' : '🔒 Скрытый'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Opportunities */}
            {activeTab === 'opportunities' && (
              <div>
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#162E3E]/40" />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                      placeholder="Поиск по названию..."
                      className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]" />
                  </div>
                </div>
                <div className="space-y-3">
                  {filteredOpps.map(opp => {
                    const company = companies.find(c => c.id === opp.companyId);
                    const isEditing = editingOpp === opp.id;
                    return (
                      <div key={opp.id} className="bg-white rounded-2xl border border-[#E2E5E6] p-5 shadow-sm">
                        {isEditing ? (
                          <div className="space-y-3">
                            <input
                              value={editData.title}
                              onChange={e => setEditData((p: any) => ({ ...p, title: e.target.value }))}
                              className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                            />
                            <textarea
                              value={editData.description}
                              onChange={e => setEditData((p: any) => ({ ...p, description: e.target.value }))}
                              rows={3}
                              className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] resize-none text-[#162E3E]"
                            />
                            <div className="flex items-center justify-between gap-3">
                              <select
                                value={editData.status}
                                onChange={e => setEditData((p: any) => ({ ...p, status: e.target.value }))}
                                className="px-3 py-2 border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E] bg-white"
                              >
                                <option value="active">Активна</option>
                                <option value="planned">Запланирована</option>
                                <option value="closed">Закрыта</option>
                              </select>
                              <div className="flex gap-2">
                                <button onClick={() => setEditingOpp(null)} className="p-2 border border-[#E2E5E6] rounded-lg hover:bg-[#FAFAF8]">
                                  <X className="w-4 h-4 text-[#162E3E]/60" />
                                </button>
                                <button onClick={() => saveEditOpp(opp.id)} className="flex items-center gap-1.5 px-3 py-2 bg-[#4EACE9] text-white rounded-lg text-sm hover:bg-[#162E3E] transition-all">
                                  <Check className="w-4 h-4" /> Сохранить
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <Link to={`/opportunity/${opp.id}`} className="font-bold text-[#162E3E] hover:text-[#4EACE9] transition-colors">
                                {opp.title}
                              </Link>
                              <p className="text-xs text-[#162E3E]/60 mt-0.5">{company?.name} · {opp.location.city}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className={`text-xs px-2 py-0.5 rounded-full ${
                                  opp.status === 'active' ? 'bg-[#4EACE9]/10 text-[#4EACE9]' :
                                  opp.status === 'planned' ? 'bg-[#F8FFB4] text-[#162E3E]' :
                                  'bg-[#E2E5E6] text-[#162E3E]/60'
                                }`}>
                                  {opp.status === 'active' ? 'Активна' : opp.status === 'planned' ? 'Запланирована' : 'Закрыта'}
                                </span>
                                <span className="text-xs text-[#162E3E]/40">{opp.type}</span>
                              </div>
                            </div>
                            <div className="flex gap-2 shrink-0">
                              <button onClick={() => startEditOpp(opp)} className="p-2 hover:bg-[#FAFAF8] rounded-lg transition-colors">
                                <Edit3 className="w-4 h-4 text-[#162E3E]/60" />
                              </button>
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
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Curators */}
            {activeTab === 'curators' && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-[#E2E5E6] p-5 shadow-sm">
                  <h3 className="font-bold text-[#162E3E] mb-4">Список кураторов</h3>
                  <div className="space-y-3">
                    {curators.map(curator => (
                      <div key={curator.id} className="flex items-center justify-between p-3 bg-[#FAFAF8] rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center text-white text-sm font-bold">
                            {curator.displayName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-[#162E3E]">{curator.displayName}</p>
                            <p className="text-xs text-[#162E3E]/60">{curator.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {curator.isAdmin && (
                            <span className="text-xs bg-[#F8FFB4] text-[#162E3E] px-2 py-0.5 rounded-full border border-[#E2E5E6]">
                              Администратор
                            </span>
                          )}
                          <span className="text-xs text-[#162E3E]/40">{curator.createdAt}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Create curator (admin only) */}
                {currentUser.isAdmin && (
                  <div className="bg-white rounded-2xl border border-[#E2E5E6] p-5 shadow-sm">
                    <h3 className="font-bold text-[#162E3E] mb-4 flex items-center gap-2">
                      <UserPlus className="w-5 h-5 text-[#4EACE9]" />
                      Создать куратора
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Имя</label>
                        <input
                          value={newCurator.displayName}
                          onChange={e => setNewCurator(p => ({ ...p, displayName: e.target.value }))}
                          placeholder="Иван Петров"
                          className="w-full px-3 py-2.5 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Email</label>
                        <input
                          type="email"
                          value={newCurator.email}
                          onChange={e => setNewCurator(p => ({ ...p, email: e.target.value }))}
                          placeholder="curator@tramplin.ru"
                          className="w-full px-3 py-2.5 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Пароль</label>
                        <input
                          type="password"
                          value={newCurator.password}
                          onChange={e => setNewCurator(p => ({ ...p, password: e.target.value }))}
                          placeholder="Минимум 6 символов"
                          className="w-full px-3 py-2.5 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                        />
                      </div>
                      {curatorError && (
                        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                          <p className="text-sm text-red-600">{curatorError}</p>
                        </div>
                      )}
                      {curatorSuccess && (
                        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl">
                          <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                          <p className="text-sm text-green-600">{curatorSuccess}</p>
                        </div>
                      )}
                      <button
                        onClick={handleCreateCurator}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#162E3E] hover:bg-[#4EACE9] text-white rounded-xl text-sm font-medium transition-all"
                      >
                        <UserPlus className="w-4 h-4" />
                        Создать куратора
                      </button>
                    </div>
                  </div>
                )}

                {!currentUser.isAdmin && (
                  <div className="bg-[#F8FFB4] rounded-2xl border border-[#E2E5E6] p-4">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[#162E3E]" />
                      <p className="text-sm text-[#162E3E]">Только администратор может создавать учётные записи кураторов.</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}