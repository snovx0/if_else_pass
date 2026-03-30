import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { MapPin, User, LogOut, ChevronDown, Settings, Briefcase, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Header() {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const getDashboardLink = () => {
    if (!currentUser) return '/login';
    if (currentUser.role === 'employer') return '/dashboard/employer';
    if (currentUser.role === 'applicant') return '/dashboard/applicant';
    if (currentUser.role === 'curator') return '/dashboard/curator';
    return '/';
  };

  const isActiveButton = (buttonType: 'vacancy' | 'event' | 'mentorship') => {
    const searchParams = new URLSearchParams(location.search);
    const typeParam = searchParams.get('type');
    
    if (buttonType === 'vacancy') {
      return location.pathname === '/' && !typeParam;
    }
    if (buttonType === 'event') {
      return location.pathname === '/' && typeParam === 'event';
    }
    if (buttonType === 'mentorship') {
      return location.pathname === '/' && typeParam === 'mentorship';
    }
    return false;
  };

  const handleVacancyClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    navigate('/');
    window.location.href = '/';
  };

  return (
    <header className="bg-white border-b border-[#E2E5E6] sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center shadow-sm">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-black tracking-tight text-[#162E3E]">
            Трамплин
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            onClick={handleVacancyClick}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              isActiveButton('vacancy') 
                ? 'bg-[#162E3E] text-white shadow-sm' 
                : 'text-[#162E3E] hover:bg-[#F8FFB4] hover:text-[#162E3E]'
            }`}
          >
            Вакансии
          </Link>
          <Link
            to="/?type=event"
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              isActiveButton('event') 
                ? 'bg-[#162E3E] text-white shadow-sm' 
                : 'text-[#162E3E] hover:bg-[#F8FFB4] hover:text-[#162E3E]'
            }`}
          >
            Мероприятия
          </Link>
          <Link
            to="/?type=mentorship"
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              isActiveButton('mentorship') 
                ? 'bg-[#162E3E] text-white shadow-sm' 
                : 'text-[#162E3E] hover:bg-[#F8FFB4] hover:text-[#162E3E]'
            }`}
          >
            Менторство
          </Link>
        </nav>

        {/* Auth */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#FAFAF8] transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center text-white text-sm font-semibold shadow-sm">
                  {currentUser.displayName[0].toUpperCase()}
                </div>
                <span className="text-sm text-[#162E3E] hidden sm:block">{currentUser.displayName}</span>
                <ChevronDown className="w-4 h-4 text-[#162E3E]/40" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-lg border border-[#E2E5E6] py-2 z-20">
                    <div className="px-4 py-2 border-b border-[#E2E5E6] mb-1">
                      <p className="text-sm font-medium text-[#162E3E]">{currentUser.displayName}</p>
                      <p className="text-xs text-[#162E3E]/60">{currentUser.email}</p>
                    </div>
                    <Link
                      to={getDashboardLink()}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-[#162E3E] hover:bg-[#FAFAF8]"
                    >
                      {currentUser.role === 'employer' ? (
                        <Briefcase className="w-4 h-4 text-[#4EACE9]" />
                      ) : currentUser.role === 'curator' ? (
                        <Settings className="w-4 h-4 text-[#4EACE9]" />
                      ) : (
                        <User className="w-4 h-4 text-[#4EACE9]" />
                      )}
                      Личный кабинет
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                      Выйти
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm text-[#162E3E] hover:text-[#4EACE9] hover:bg-[#FAFAF8] rounded-lg transition-colors"
              >
                Войти
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-medium text-white bg-[#4EACE9] hover:bg-[#162E3E] rounded-lg transition-all shadow-sm"
              >
                Регистрация
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}