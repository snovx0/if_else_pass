import { Outlet } from 'react-router';
import { Header } from './Header';

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8]">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-[#E2E5E6] py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#4EACE9] to-[#162E3E] flex items-center justify-center shadow-sm">
              <span className="text-white text-xs font-black">Т</span>
            </div>
            <span className="text-sm font-semibold text-[#162E3E]">Трамплин</span>
            <span className="text-xs text-[#162E3E]/40">— платформа для IT-карьеры</span>
          </div>
          <p className="text-xs text-[#162E3E]/40">© 2026 Трамплин. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}