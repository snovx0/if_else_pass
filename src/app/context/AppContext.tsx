import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, Application, ApplicantProfile, Company, Opportunity } from '../types';
import { USERS, APPLICATIONS, APPLICANT_PROFILES, COMPANIES, OPPORTUNITIES } from '../data/mockData';

interface AppContextType {
  currentUser: User | null;
  login: (email: string, password: string) => User | null;
  logout: () => void;
  register: (email: string, displayName: string, password: string, role: 'applicant' | 'employer') => boolean;

  users: User[];
  companies: Company[];
  opportunities: Opportunity[];
  applications: Application[];
  applicantProfiles: ApplicantProfile[];

  guestFavorites: string[];
  toggleGuestFavorite: (opportunityId: string) => void;

  applyToOpportunity: (opportunityId: string, coverLetter: string) => boolean;
  updateApplicationStatus: (applicationId: string, status: Application['status']) => void;
  createOpportunity: (opportunity: Omit<Opportunity, 'id' | 'publishedAt'>) => void;
  updateOpportunity: (id: string, updates: Partial<Opportunity>) => void;
  updateApplicantProfile: (userId: string, updates: Partial<ApplicantProfile>) => void;
  updateCompany: (companyId: string, updates: Partial<Company>) => void;
  verifyCompany: (companyId: string, verified: boolean) => void;
  addContact: (userId: string, contactId: string) => void;
  removeContact: (userId: string, contactId: string) => void;
  createCurator: (email: string, displayName: string, password: string) => boolean;
  toggleFavoriteOpportunity: (opportunityId: string) => void;
  isOpportunityFavorited: (opportunityId: string) => boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('tramplin_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('tramplin_users');
    return saved ? JSON.parse(saved) : USERS;
  });
  
  const [companies, setCompanies] = useState<Company[]>(() => {
    const saved = localStorage.getItem('tramplin_companies');
    return saved ? JSON.parse(saved) : COMPANIES;
  });
  
  const [opportunities, setOpportunities] = useState<Opportunity[]>(() => {
    const saved = localStorage.getItem('tramplin_opportunities');
    return saved ? JSON.parse(saved) : OPPORTUNITIES;
  });
  
  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = localStorage.getItem('tramplin_applications');
    return saved ? JSON.parse(saved) : APPLICATIONS;
  });
  
  const [applicantProfiles, setApplicantProfiles] = useState<ApplicantProfile[]>(() => {
    const saved = localStorage.getItem('tramplin_profiles');
    return saved ? JSON.parse(saved) : APPLICANT_PROFILES;
  });
  
  const [guestFavorites, setGuestFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('tramplin_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  // Сохраняем все данные в localStorage при изменении
  useEffect(() => {
    localStorage.setItem('tramplin_users', JSON.stringify(users));
  }, [users]);
  
  useEffect(() => {
    localStorage.setItem('tramplin_companies', JSON.stringify(companies));
  }, [companies]);
  
  useEffect(() => {
    localStorage.setItem('tramplin_opportunities', JSON.stringify(opportunities));
  }, [opportunities]);
  
  useEffect(() => {
    localStorage.setItem('tramplin_applications', JSON.stringify(applications));
  }, [applications]);
  
  useEffect(() => {
    localStorage.setItem('tramplin_profiles', JSON.stringify(applicantProfiles));
  }, [applicantProfiles]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('tramplin_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('tramplin_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('tramplin_favorites', JSON.stringify(guestFavorites));
  }, [guestFavorites]);

  const login = (email: string, password: string): User | null => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setCurrentUser(user);
      return user;
    }
    return null;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const register = (email: string, displayName: string, password: string, role: 'applicant' | 'employer'): boolean => {
    if (users.find(u => u.email === email)) return false;
    
    const newUser: User = {
      id: `u${Date.now()}`,
      email,
      displayName,
      password,
      role,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setUsers(prev => [...prev, newUser]);

    if (role === 'applicant') {
      const newProfile: ApplicantProfile = {
        userId: newUser.id,
        firstName: displayName.split(' ')[0] || displayName,
        lastName: displayName.split(' ')[1] || '',
        university: '',
        skills: [],
        experience: '',
        repos: [],
        favorites: [],
        contacts: [],
        privacy: { showProfile: true, showApplications: false, showResume: true },
      };
      setApplicantProfiles(prev => [...prev, newProfile]);
    }

    setCurrentUser(newUser);
    return true;
  };

  const createCurator = (email: string, displayName: string, password: string): boolean => {
    if (users.find(u => u.email === email)) return false;
    
    const newUser: User = {
      id: `u${Date.now()}`,
      email,
      displayName,
      password,
      role: 'curator',
      createdAt: new Date().toISOString().split('T')[0],
      isAdmin: false,
    };
    setUsers(prev => [...prev, newUser]);
    return true;
  };

  const toggleGuestFavorite = (opportunityId: string) => {
    setGuestFavorites(prev =>
      prev.includes(opportunityId)
        ? prev.filter(id => id !== opportunityId)
        : [...prev, opportunityId]
    );
  };

  const toggleFavoriteOpportunity = (opportunityId: string) => {
    if (!currentUser) {
      toggleGuestFavorite(opportunityId);
      return;
    }
    if (currentUser.role === 'applicant') {
      setApplicantProfiles(prev =>
        prev.map(p => {
          if (p.userId !== currentUser.id) return p;
          const isFav = p.favorites.includes(opportunityId);
          return {
            ...p,
            favorites: isFav ? p.favorites.filter(id => id !== opportunityId) : [...p.favorites, opportunityId],
          };
        })
      );
    }
  };

  const isOpportunityFavorited = (opportunityId: string): boolean => {
    if (!currentUser) {
      return guestFavorites.includes(opportunityId);
    }
    if (currentUser.role === 'applicant') {
      const profile = applicantProfiles.find(p => p.userId === currentUser.id);
      return profile ? profile.favorites.includes(opportunityId) : false;
    }
    return false;
  };

  const applyToOpportunity = (opportunityId: string, coverLetter: string): boolean => {
    if (!currentUser || currentUser.role !== 'applicant') return false;
    
    const existing = applications.find(
      a => a.opportunityId === opportunityId && a.applicantId === currentUser.id
    );
    if (existing) return false;
    
    const newApp: Application = {
      id: `a${Date.now()}`,
      opportunityId,
      applicantId: currentUser.id,
      appliedAt: new Date().toISOString().split('T')[0],
      status: 'pending',
      coverLetter,
    };
    setApplications(prev => [...prev, newApp]);
    return true;
  };

  const updateApplicationStatus = (applicationId: string, status: Application['status']) => {
    setApplications(prev =>
      prev.map(a => a.id === applicationId ? { ...a, status } : a)
    );
  };

  const createOpportunity = (opportunityData: Omit<Opportunity, 'id' | 'publishedAt'>) => {
    const newOpp: Opportunity = {
      ...opportunityData,
      id: `o${Date.now()}`,
      publishedAt: new Date().toISOString().split('T')[0],
    };
    setOpportunities(prev => [...prev, newOpp]);
  };

  const updateOpportunity = (id: string, updates: Partial<Opportunity>) => {
    setOpportunities(prev =>
      prev.map(o => o.id === id ? { ...o, ...updates } : o)
    );
  };

  const updateApplicantProfile = (userId: string, updates: Partial<ApplicantProfile>) => {
    setApplicantProfiles(prev =>
      prev.map(p => p.userId === userId ? { ...p, ...updates } : p)
    );
  };

  const updateCompany = (companyId: string, updates: Partial<Company>) => {
    setCompanies(prev =>
      prev.map(c => c.id === companyId ? { ...c, ...updates } : c)
    );
  };

  const verifyCompany = (companyId: string, verified: boolean) => {
    setCompanies(prev =>
      prev.map(c => c.id === companyId ? { ...c, verified } : c)
    );
  };

  const addContact = (userId: string, contactId: string) => {
    setApplicantProfiles(prev =>
      prev.map(p => {
        if (p.userId !== userId) return p;
        if (p.contacts.includes(contactId)) return p;
        return { ...p, contacts: [...p.contacts, contactId] };
      })
    );
  };

  const removeContact = (userId: string, contactId: string) => {
    setApplicantProfiles(prev =>
      prev.map(p => {
        if (p.userId !== userId) return p;
        return { ...p, contacts: p.contacts.filter(id => id !== contactId) };
      })
    );
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      login,
      logout,
      register,
      users,
      companies,
      opportunities,
      applications,
      applicantProfiles,
      guestFavorites,
      toggleGuestFavorite,
      applyToOpportunity,
      updateApplicationStatus,
      createOpportunity,
      updateOpportunity,
      updateApplicantProfile,
      updateCompany,
      verifyCompany,
      addContact,
      removeContact,
      createCurator,
      toggleFavoriteOpportunity,
      isOpportunityFavorited,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}