import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Eye, EyeOff, UserPlus, MapPin, AlertCircle, Check, Building2, GraduationCap, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

type Role = 'applicant' | 'employer';
type Step = 'role' | 'basic' | 'extra';

export default function RegisterPage() {
  const { register } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('role');
  const [role, setRole] = useState<Role>('applicant');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [inn, setInn] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    setError('');
    if (step === 'role') {
      setStep('basic');
    } else if (step === 'basic') {
      if (!email || !displayName || !password) {
        setError('Заполните все обязательные поля');
        return;
      }
      if (password !== confirmPassword) {
        setError('Пароли не совпадают');
        return;
      }
      if (password.length < 6) {
        setError('Пароль должен содержать минимум 6 символов');
        return;
      }
      if (role === 'employer') {
        setStep('extra');
      } else {
        handleSubmit();
      }
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const success = register(email, displayName, password, role);
    if (success) {
      if (role === 'employer') navigate('/dashboard/employer');
      else navigate('/dashboard/applicant');
    } else {
      setError('Этот email уже зарегистрирован');
    }
    setLoading(false);
  };

  const roles = [
    {
      id: 'applicant' as Role,
      icon: GraduationCap,
      title: 'Я соискатель',
      description: 'Студент или выпускник, ищущий работу, стажировку или менторство',
      color: 'border-[#4EACE9] bg-[#4EACE9]/10',
      iconColor: 'text-[#4EACE9]',
    },
    {
      id: 'employer' as Role,
      icon: Building2,
      title: 'Я работодатель',
      description: 'Компания или ИП, предлагающая вакансии, стажировки или менторство',
      color: 'border-[#F8FFB4] bg-[#F8FFB4]',
      iconColor: 'text-[#162E3E]',
    },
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
          <h1 className="text-2xl font-bold text-[#162E3E]">Создать аккаунт</h1>
          <p className="text-[#162E3E]/60 mt-1">
            {step === 'role' && 'Выберите роль на платформе'}
            {step === 'basic' && 'Основная информация'}
            {step === 'extra' && 'Верификация компании'}
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {['role', 'basic', ...(role === 'employer' ? ['extra'] : [])].map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                step === s ? 'bg-[#4EACE9] text-white' :
                (step === 'extra' && s === 'basic') || (step === 'basic' && s === 'role') || (step === 'extra' && s === 'role')
                  ? 'bg-[#F8FFB4] text-[#162E3E]' : 'bg-[#E2E5E6] text-[#162E3E]/60'
              }`}>
                {(step === 'extra' && s === 'basic') || (step === 'basic' && s === 'role') || (step === 'extra' && s === 'role')
                  ? <Check className="w-3.5 h-3.5" />
                  : i + 1
                }
              </div>
              {i < (role === 'employer' ? 2 : 1) && (
                <div className="flex-1 h-0.5 bg-[#E2E5E6] rounded" />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E2E5E6] p-6">
          {/* Step: Role */}
          {step === 'role' && (
            <div className="space-y-3">
              {roles.map(r => (
                <button
                  key={r.id}
                  onClick={() => setRole(r.id)}
                  className={`w-full flex items-start gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                    role === r.id ? r.color : 'border-[#E2E5E6] hover:border-[#4EACE9]'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm`}>
                    <r.icon className={`w-5 h-5 ${role === r.id ? r.iconColor : 'text-[#162E3E]/40'}`} />
                  </div>
                  <div>
                    <p className={`font-semibold ${role === r.id ? 'text-[#162E3E]' : 'text-[#162E3E]/80'}`}>
                      {r.title}
                    </p>
                    <p className="text-sm text-[#162E3E]/60 mt-0.5">{r.description}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 ml-auto shrink-0 mt-0.5 flex items-center justify-center ${
                    role === r.id ? 'border-[#4EACE9] bg-[#4EACE9]' : 'border-[#E2E5E6]'
                  }`}>
                    {role === r.id && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Step: Basic info */}
          {step === 'basic' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#162E3E] mb-1.5">
                  {role === 'employer' ? 'Контактное лицо' : 'Ваше имя'}
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder={role === 'employer' ? 'Иван Петров' : 'Александр Иванов'}
                  className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] focus:bg-white transition-all text-[#162E3E]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#162E3E] mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.ru"
                  className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] focus:bg-white transition-all text-[#162E3E]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#162E3E] mb-1.5">Пароль</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Минимум 6 символов"
                    className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] focus:bg-white transition-all pr-11 text-[#162E3E]"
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
              <div>
                <label className="block text-sm font-medium text-[#162E3E] mb-1.5">Подтвердите пароль</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] focus:bg-white transition-all text-[#162E3E]"
                />
              </div>
            </div>
          )}

          {/* Step: Company verification */}
          {step === 'extra' && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 bg-[#4EACE9]/10 rounded-xl border border-[#4EACE9]/20">
                <ShieldCheck className="w-5 h-5 text-[#4EACE9] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-[#4EACE9]">Верификация компании</p>
                  <p className="text-xs text-[#162E3E]/60 mt-0.5">
                    Для создания вакансий необходимо подтвердить статус компании. Куратор проверит данные в течение 24 часов.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#162E3E] mb-1.5">Название компании *</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  placeholder="ООО «Ваша Компания»"
                  className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] focus:bg-white transition-all text-[#162E3E]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#162E3E] mb-1.5">ИНН компании *</label>
                <input
                  type="text"
                  value={inn}
                  onChange={e => setInn(e.target.value)}
                  placeholder="7736207543"
                  className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] focus:bg-white transition-all text-[#162E3E]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#162E3E] mb-1.5">
                  Корпоративная почта
                  <span className="text-xs text-[#162E3E]/40 ml-1">(для верификации)</span>
                </label>
                <input
                  type="email"
                  value={officialEmail}
                  onChange={e => setOfficialEmail(e.target.value)}
                  placeholder="hr@company.ru"
                  className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#E2E5E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4EACE9] focus:bg-white transition-all text-[#162E3E]"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl mt-4">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            {step !== 'role' && (
              <button
                onClick={() => setStep(step === 'extra' ? 'basic' : 'role')}
                className="px-4 py-3 border border-[#E2E5E6] text-[#162E3E] rounded-xl text-sm font-medium hover:bg-[#FAFAF8] transition-colors"
              >
                Назад
              </button>
            )}
            <button
              onClick={step === 'extra' ? handleSubmit : handleNext}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#4EACE9] to-[#162E3E] hover:from-[#162E3E] hover:to-[#4EACE9] text-white rounded-xl font-medium transition-all duration-300 disabled:opacity-60"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              {step === 'extra' ? 'Зарегистрироваться' : step === 'basic' && role !== 'employer' ? 'Зарегистрироваться' : 'Далее'}
            </button>
          </div>

          {step === 'role' && (
            <p className="text-center text-sm text-[#162E3E]/60 mt-4">
              Уже есть аккаунт?{' '}
              <Link to="/login" className="text-[#4EACE9] hover:text-[#162E3E] font-medium transition-colors">Войти</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}