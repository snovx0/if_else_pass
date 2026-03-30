import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OpportunityDetailPage from './pages/OpportunityDetailPage';
import ApplicantDashboard from './pages/ApplicantDashboard';
import EmployerDashboard from './pages/EmployerDashboard';
import CuratorDashboard from './pages/CuratorDashboard';

function NotFound() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-black text-gray-200 mb-4">404</h1>
        <p className="text-gray-500 mb-4">Страница не найдена</p>
        <a href="/" className="text-indigo-600 hover:underline">← На главную</a>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: 'login', Component: LoginPage },
      { path: 'register', Component: RegisterPage },
      { path: 'opportunity/:id', Component: OpportunityDetailPage },
      { path: 'dashboard/applicant', Component: ApplicantDashboard },
      { path: 'dashboard/employer', Component: EmployerDashboard },
      { path: 'dashboard/curator', Component: CuratorDashboard },
      { path: '*', Component: NotFound },
    ],
  },
]);
