import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Eye, EyeOff, LogIn, MapPin, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    await new Promise(r => setTimeout(r, 400));

    const user = login(email, password);
    if (user) {
      if (user.role === 'employer') navigate('/dashboard/employer');
      else if (user.role === 'curator') navigate('/dashboard/curator');
      else navigate('/dashboard/applicant');
    } else {
      setError('Неверный email или пароль');
    }
    setLoading(false);
  };

  const demoAccounts = [
    { role: 'Соискатель', email: 'student@mail.ru', password: 'password123', color: 'bg-[#4EACE9]/10 border-[#4EACE9]/20 text-[#4EACE9]' },
    { role: 'Работодатель', email: 'hr@yandex-team.ru', password: 'password123', color: 'bg-[#F8FFB4] border-[#E2E5E6] text-[#162E3E]' },
    { role: 'Администратор', email: 'admin@tramplin.ru', password: 'admin123', color: 'bg-[#162E3E]/10 border-[#162E3E]/20 text-[#162E3E]' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAFAF8] via-white to-[#F8FFB4]/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center shadow-md">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-black text-[#162E3E]">Трамплин</span>
          </Link>
          <h1 className="text-2xl font-bold text-[#162E3E]">Войти в аккаунт</h1>
          <p className="text-[#162E3E]/60 mt-1">Добро пожаловать обратно</p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-lg border border-[#E2E5E6] p-6 mb-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#162E3E] mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.ru"
                className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] focus:border-transparent focus:bg-white transition-all text-[#162E3E]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#162E3E] mb-1.5">
                Пароль
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] focus:border-transparent focus:bg-white transition-all pr-11 text-[#162E3E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#162E3E]/40 hover:text-[#4EACE9] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#4EACE9] to-[#162E3E] hover:from-[#162E3E] hover:to-[#4EACE9] text-white rounded-xl font-medium transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              {loading ? 'Входим...' : 'Войти'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm text-[#162E3E]/60">
              Нет аккаунта?{' '}
              <Link to="/register" className="text-[#4EACE9] hover:text-[#162E3E] font-medium transition-colors">
                Зарегистрироваться
              </Link>
            </p>
          </div>
        </div>

        {/* Demo accounts */}
        <div className="bg-white rounded-2xl border border-[#E2E5E6] p-4 shadow-sm">
          <p className="text-xs font-semibold text-[#162E3E]/60 uppercase tracking-wide mb-3">Демо-аккаунты</p>
          <div className="space-y-2">
            {demoAccounts.map(acc => (
              <button
                key={acc.email}
                onClick={() => { setEmail(acc.email); setPassword(acc.password); }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all hover:opacity-80 hover:scale-[1.02] ${acc.color}`}
              >
                <span className="font-semibold">{acc.role}</span>
                <span className="opacity-75">{acc.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}