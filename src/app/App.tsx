import { RouterProvider } from 'react-router';
import { router } from './routes';
import { AppProvider } from './context/AppContext';
import { Toaster } from 'sonner';

export default function App() {
  return (
    <AppProvider>
      {/* Добавьте класс font-primary сюда ↓ */}
      <div className="font-primary">
        <RouterProvider router={router} />
        <Toaster position="top-right" richColors />
      </div>
    </AppProvider>
  );
}