import { useState } from 'react';
import type { ElementType } from 'react';
import { useNavigate, Link } from 'react-router';
import {
  User, Briefcase, Heart, Clock, Users, Settings, Plus, X, Edit3, Check,
  Github, GraduationCap, Star, Eye, EyeOff, Send, UserPlus, UserMinus, Tag, Search
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OpportunityCard } from '../components/OpportunityCard';

type Tab = 'profile' | 'opportunities' | 'applications' | 'favorites' | 'contacts' | 'settings';

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  pending: { label: 'На рассмотрении', color: 'bg-yellow-50 text-yellow-700 border-yellow-200', icon: '⏳' },
  accepted: { label: 'Принят', color: 'bg-green-50 text-green-700 border-green-200', icon: '✅' },
  rejected: { label: 'Отклонён', color: 'bg-red-50 text-red-700 border-red-200', icon: '❌' },
  reserve: { label: 'В резерве', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: '🔖' },
};

const TYPE_LABELS: Record<string, string> = {
  vacancy: 'Вакансия', internship: 'Стажировка', mentorship: 'Менторство', event: 'Мероприятие',
};

export default function ApplicantDashboard() {
  const { currentUser, applicantProfiles, opportunities, companies, applications, users,
    updateApplicantProfile, addContact, removeContact, toggleFavoriteOpportunity, isOpportunityFavorited } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [editingProfile, setEditingProfile] = useState(false);
  const [showFindContactsModal, setShowFindContactsModal] = useState(false);
  const [contactSearch, setContactSearch] = useState('');

  const profile = applicantProfiles.find(p => p.userId === currentUser?.id);

  const [profileData, setProfileData] = useState(() => ({
    firstName: profile?.firstName || '',
    lastName: profile?.lastName || '',
    middleName: profile?.middleName || '',
    university: profile?.university || '',
    course: profile?.course?.toString() || '',
    graduationYear: profile?.graduationYear?.toString() || '',
    skills: profile?.skills.join(', ') || '',
    experience: profile?.experience || '',
    repos: profile?.repos.join('\n') || '',
  }));

  if (!currentUser || currentUser.role !== 'applicant') {
    navigate('/login');
    return null;
  }

  if (!profile) return null;

  const myApplications = applications.filter(a => a.applicantId === currentUser.id);
  const favoriteOpps = opportunities.filter(o => isOpportunityFavorited(o.id));
  const myContacts = users.filter(u => profile.contacts.includes(u.id));

  const publicApplicants = applicantProfiles.filter(p =>
    p.userId !== currentUser.id && p.privacy.showProfile
  );

  // Фильтрация для поиска контактов
  const filteredApplicants = publicApplicants.filter(p => {
    const user = users.find(u => u.id === p.userId);
    const searchLower = contactSearch.toLowerCase();
    return !profile.contacts.includes(p.userId) && (
      p.firstName.toLowerCase().includes(searchLower) ||
      p.lastName.toLowerCase().includes(searchLower) ||
      p.university.toLowerCase().includes(searchLower) ||
      p.skills.some(s => s.toLowerCase().includes(searchLower)) ||
      user?.displayName.toLowerCase().includes(searchLower)
    );
  });

  const saveProfile = () => {
    updateApplicantProfile(currentUser.id, {
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      middleName: profileData.middleName,
      university: profileData.university,
      course: parseInt(profileData.course) || undefined,
      graduationYear: parseInt(profileData.graduationYear) || undefined,
      skills: profileData.skills.split(',').map(s => s.trim()).filter(Boolean),
      experience: profileData.experience,
      repos: profileData.repos.split('\n').map(r => r.trim()).filter(Boolean),
    });
    setEditingProfile(false);
  };

  const tabs: Array<{ id: Tab; label: string; icon: ElementType; count?: number }> = [
    { id: 'profile', label: 'Профиль', icon: User },
    { id: 'opportunities', label: 'Вакансии', icon: Briefcase },
    { id: 'favorites', label: 'Избранное', icon: Heart, count: favoriteOpps.length },
    { id: 'applications', label: 'Отклики', icon: Clock, count: myApplications.length },
    { id: 'contacts', label: 'Контакты', icon: Users, count: myContacts.length },
    { id: 'settings', label: 'Настройки', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8] font-primary">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header - обновлен под цветовую гамму */}
        <div className="bg-gradient-to-r from-[#162E3E] to-[#4EACE9] rounded-2xl p-6 mb-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#F8FFB4] rounded-full blur-3xl opacity-10 -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-[#F8FFB4]/20 flex items-center justify-center text-2xl font-black">
              {profile.firstName[0]}{profile.lastName[0]}
            </div>
            <div>
              <h1 className="text-xl font-black">{profile.firstName} {profile.lastName}</h1>
              <p className="text-white/70 text-sm">{profile.university || 'Вуз не указан'}</p>
              <div className="flex items-center gap-3 mt-1">
                {profile.course && (
                  <span className="text-xs bg-[#F8FFB4]/20 px-2 py-0.5 rounded-full">
                    {profile.course} курс
                  </span>
                )}
                {profile.graduationYear && (
                  <span className="text-xs bg-[#F8FFB4]/20 px-2 py-0.5 rounded-full">
                    Выпуск {profile.graduationYear}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar tabs - обновлены цвета */}
          <div className="w-56 shrink-0">
            <div className="bg-white rounded-2xl border border-[#E2E5E6] p-2 space-y-1 shadow-sm">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-[#162E3E] text-white shadow-md'
                      : 'text-[#162E3E] hover:bg-[#F8FFB4] hover:text-[#162E3E]'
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
            {/* Profile tab - обновлены цвета */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-2xl border border-[#E2E5E6] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-[#162E3E]">Мой профиль</h2>
                  {!editingProfile ? (
                    <button
                      onClick={() => setEditingProfile(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-[#F8FFB4] text-[#162E3E] rounded-xl text-sm font-medium hover:bg-[#E2E5E6] transition-all"
                    >
                      <Edit3 className="w-4 h-4" /> Редактировать
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button onClick={() => setEditingProfile(false)} className="px-3 py-2 border border-[#E2E5E6] text-[#162E3E] rounded-xl text-sm hover:bg-[#FAFAF8]">
                        Отмена
                      </button>
                      <button onClick={saveProfile} className="flex items-center gap-1.5 px-4 py-2 bg-[#4EACE9] text-white rounded-xl text-sm font-medium hover:bg-[#162E3E] transition-all">
                        <Check className="w-4 h-4" /> Сохранить
                      </button>
                    </div>
                  )}
                </div>

                {!editingProfile ? (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-[#162E3E]/60 mb-1">ФИО</p>
                        <p className="text-sm font-medium text-[#162E3E]">
                          {profile.lastName} {profile.firstName} {profile.middleName}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#162E3E]/60 mb-1">Вуз / Курс</p>
                        <p className="text-sm font-medium text-[#162E3E]">
                          {profile.university || '—'} {profile.course ? `, ${profile.course} курс` : ''}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-[#162E3E]/60 mb-2">Навыки</p>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.skills.length ? profile.skills.map(s => (
                          <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F8FFB4] text-[#162E3E] rounded-lg text-xs font-medium">
                            <Tag className="w-3 h-3" />{s}
                          </span>
                        )) : <span className="text-sm text-[#162E3E]/40">Не указаны</span>}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-[#162E3E]/60 mb-1">Опыт и проекты</p>
                      <p className="text-sm text-[#162E3E]/80 whitespace-pre-line">{profile.experience || '—'}</p>
                    </div>

                    <div>
                      <p className="text-xs text-[#162E3E]/60 mb-2 flex items-center gap-1">
                        <Github className="w-3.5 h-3.5" /> Репозитории
                      </p>
                      <div className="space-y-1">
                        {profile.repos.length ? profile.repos.map(r => (
                          <a key={r} href={r} target="_blank" rel="noopener noreferrer"
                            className="block text-sm text-[#4EACE9] hover:underline truncate">
                            {r}
                          </a>
                        )) : <span className="text-sm text-[#162E3E]/40">Не указаны</span>}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Фамилия</label>
                        <input value={profileData.lastName} onChange={e => setProfileData(p => ({ ...p, lastName: e.target.value }))}
                          className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Имя</label>
                        <input value={profileData.firstName} onChange={e => setProfileData(p => ({ ...p, firstName: e.target.value }))}
                          className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Отчество</label>
                        <input value={profileData.middleName} onChange={e => setProfileData(p => ({ ...p, middleName: e.target.value }))}
                          className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Вуз</label>
                        <input value={profileData.university} onChange={e => setProfileData(p => ({ ...p, university: e.target.value }))}
                          className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Курс</label>
                        <input type="number" value={profileData.course} onChange={e => setProfileData(p => ({ ...p, course: e.target.value }))}
                          className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Навыки (через запятую)</label>
                      <input value={profileData.skills} onChange={e => setProfileData(p => ({ ...p, skills: e.target.value }))}
                        placeholder="React, Python, SQL..."
                        className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Опыт и проекты</label>
                      <textarea value={profileData.experience} onChange={e => setProfileData(p => ({ ...p, experience: e.target.value }))}
                        rows={4}
                        className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] resize-none text-[#162E3E]" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#162E3E]/60 mb-1">Репозитории (каждый с новой строки)</label>
                      <textarea value={profileData.repos} onChange={e => setProfileData(p => ({ ...p, repos: e.target.value }))}
                        rows={3} placeholder="https://github.com/username"
                        className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E2E5E6] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] resize-none text-[#162E3E]" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Opportunities tab */}
            {activeTab === 'opportunities' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-[#162E3E]">Актуальные вакансии</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {opportunities.filter(o => o.status === 'active').slice(0, 6).map(opp => (
                    <OpportunityCard key={opp.id} opportunity={opp} company={companies.find(c => c.id === opp.companyId)} />
                  ))}
                </div>
                <div className="mt-4 text-center">
                  <Link to="/" className="text-sm text-[#4EACE9] hover:underline">
                    Смотреть все вакансии →
                  </Link>
                </div>
              </div>
            )}

            {/* Favorites tab */}
            {activeTab === 'favorites' && (
              <div>
                <h2 className="text-lg font-bold text-[#162E3E] mb-4">Избранное</h2>
                {favoriteOpps.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E2E5E6] py-16 text-center shadow-sm">
                    <Heart className="w-10 h-10 text-[#E2E5E6] mx-auto mb-3" />
                    <p className="text-[#162E3E]/60">Нет избранных вакансий</p>
                    <Link to="/" className="text-sm text-[#4EACE9] hover:underline mt-1 block">Найти вакансии</Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {favoriteOpps.map(opp => (
                      <OpportunityCard key={opp.id} opportunity={opp} company={companies.find(c => c.id === opp.companyId)} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Applications tab */}
            {activeTab === 'applications' && (
              <div>
                <h2 className="text-lg font-bold text-[#162E3E] mb-4">История откликов</h2>
                {myApplications.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E2E5E6] py-16 text-center shadow-sm">
                    <Send className="w-10 h-10 text-[#E2E5E6] mx-auto mb-3" />
                    <p className="text-[#162E3E]/60">Вы ещё не откликались на вакансии</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myApplications.map(app => {
                      const opp = opportunities.find(o => o.id === app.opportunityId);
                      const company = companies.find(c => c.id === opp?.companyId);
                      const statusConf = STATUS_CONFIG[app.status];
                      return (
                        <div key={app.id} className="bg-white rounded-2xl border border-[#E2E5E6] p-4 shadow-sm">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              {opp && (
                                <Link to={`/opportunity/${opp.id}`} className="font-semibold text-[#162E3E] hover:text-[#4EACE9] transition-colors">
                                  {opp.title}
                                </Link>
                              )}
                              {company && <p className="text-sm text-[#162E3E]/60">{company.name}</p>}
                              {opp && (
                                <p className="text-xs text-[#162E3E]/40 mt-1">{TYPE_LABELS[opp.type]}</p>
                              )}
                              {app.coverLetter && (
                                <p className="text-sm text-[#162E3E]/60 mt-2 line-clamp-2 italic">"{app.coverLetter}"</p>
                              )}
                            </div>
                            <div className="text-right shrink-0">
                              <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${statusConf.color}`}>
                                {statusConf.icon} {statusConf.label}
                              </span>
                              <p className="text-xs text-[#162E3E]/40 mt-1">
                                {new Date(app.appliedAt).toLocaleDateString('ru-RU')}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Contacts tab - с новой кнопкой "Найти контакты" */}
            {activeTab === 'contacts' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#162E3E]">Мои контакты</h2>
                  <button
                    onClick={() => setShowFindContactsModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#4EACE9] text-white rounded-xl text-sm font-medium hover:bg-[#162E3E] transition-all shadow-sm"
                  >
                    <Search className="w-4 h-4" />
                    Найти контакты
                  </button>
                </div>

                {myContacts.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E2E5E6] py-10 text-center shadow-sm">
                    <Users className="w-10 h-10 text-[#E2E5E6] mx-auto mb-3" />
                    <p className="text-[#162E3E]/60">Нет контактов</p>
                    <button
                      onClick={() => setShowFindContactsModal(true)}
                      className="text-sm text-[#4EACE9] hover:underline mt-1"
                    >
                      Найти контакты →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {myContacts.map(user => {
                      const contactProfile = applicantProfiles.find(p => p.userId === user.id);
                      return (
                        <div key={user.id} className="bg-white rounded-xl border border-[#E2E5E6] p-4 flex items-center justify-between shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center text-white font-bold">
                              {user.displayName[0]}
                            </div>
                            <div>
                              <p className="font-medium text-[#162E3E]">{user.displayName}</p>
                              {contactProfile && (
                                <p className="text-xs text-[#162E3E]/60">{contactProfile.university}</p>
                              )}
                              {contactProfile && contactProfile.skills.length > 0 && (
                                <div className="flex gap-1 mt-1">
                                  {contactProfile.skills.slice(0, 3).map(s => (
                                    <span key={s} className="text-xs bg-[#F8FFB4] text-[#162E3E] px-1.5 py-0.5 rounded">{s}</span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => removeContact(currentUser.id, user.id)}
                            className="p-2 text-[#162E3E]/40 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <UserMinus className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Settings tab - обновлены цвета */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-2xl border border-[#E2E5E6] p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#162E3E] mb-5">Настройки приватности</h2>

                <div className="space-y-4">
                  {[
                    { key: 'showProfile' as const, label: 'Показывать профиль', desc: 'Другие соискатели смогут видеть ваш профиль и добавлять в контакты' },
                    { key: 'showResume' as const, label: 'Показывать резюме и навыки', desc: 'Ваши навыки, опыт и репозитории будут видны контактам' },
                    { key: 'showApplications' as const, label: 'Показывать отклики', desc: 'Контакты смогут видеть, на какие вакансии вы откликались' },
                  ].map(setting => (
                    <div key={setting.key} className="flex items-start justify-between gap-4 p-4 rounded-xl border border-[#E2E5E6] hover:border-[#4EACE9] transition-colors">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-[#162E3E]">{setting.label}</p>
                        <p className="text-xs text-[#162E3E]/60 mt-0.5">{setting.desc}</p>
                      </div>
                      <button
                        onClick={() => updateApplicantProfile(currentUser.id, {
                          privacy: { ...profile.privacy, [setting.key]: !profile.privacy[setting.key] }
                        })}
                        className={`relative w-12 h-6 rounded-full transition-colors shrink-0 ${
                          profile.privacy[setting.key] ? 'bg-[#4EACE9]' : 'bg-[#E2E5E6]'
                        }`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                          profile.privacy[setting.key] ? 'translate-x-7' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-[#F8FFB4] rounded-xl border border-[#E2E5E6]">
                  <div className="flex items-start gap-3">
                    {profile.privacy.showProfile ? (
                      <Eye className="w-5 h-5 text-[#162E3E] shrink-0 mt-0.5" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-[#162E3E] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-[#162E3E]">
                        {profile.privacy.showProfile ? 'Ваш профиль виден другим пользователям' : 'Ваш профиль скрыт'}
                      </p>
                      <p className="text-xs text-[#162E3E]/60 mt-0.5">
                        Открытый профиль помогает найти контакты и получать рекомендации.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Модальное окно "Найти контакты" */}
      {showFindContactsModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-[#E2E5E6] px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#162E3E]">Найти контакты</h2>
              <button
                onClick={() => {
                  setShowFindContactsModal(false);
                  setContactSearch('');
                }}
                className="p-2 hover:bg-[#FAFAF8] rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-[#162E3E]/60" />
              </button>
            </div>

            <div className="p-6">
              {/* Поиск */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#162E3E]/40" />
                <input
                  type="text"
                  placeholder="Поиск по имени, вузу, навыкам..."
                  value={contactSearch}
                  onChange={e => setContactSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] text-[#162E3E]"
                />
              </div>

              {/* Результаты */}
              <div className="space-y-2 max-h-[50vh] overflow-y-auto">
                {filteredApplicants.length === 0 ? (
                  <div className="text-center py-10">
                    <Users className="w-10 h-10 text-[#E2E5E6] mx-auto mb-3" />
                    <p className="text-[#162E3E]/60">Ничего не найдено</p>
                  </div>
                ) : (
                  filteredApplicants.map(p => {
                    const user = users.find(u => u.id === p.userId);
                    return (
                      <div key={p.userId} className="bg-white rounded-xl border border-[#E2E5E6] p-4 flex items-center justify-between hover:border-[#4EACE9] transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center text-white font-bold">
                            {p.firstName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-[#162E3E]">{p.firstName} {p.lastName}</p>
                            <p className="text-xs text-[#162E3E]/60">{p.university}</p>
                            <div className="flex gap-1 mt-1">
                              {p.skills.slice(0, 3).map(s => (
                                <span key={s} className="text-xs bg-[#F8FFB4] text-[#162E3E] px-1.5 py-0.5 rounded">{s}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            addContact(currentUser.id, p.userId);
                            setContactSearch('');
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#4EACE9] text-white rounded-lg text-xs font-medium hover:bg-[#162E3E] transition-all"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Добавить
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}