import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { router } from './router/routes';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { NotificationProvider } from './context/NotificationContext';
import LoadingScreen from './components/common/LoadingScreen';
import ThemeToggle from './components/common/ThemeToggle';
import NotificationCenter from './components/common/NotificationCenter';

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <NotificationProvider>
          <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
            <a href="#main-content" className="skip-link">Skip to main content</a>
            <div id="main-content" tabIndex={-1}>
              <Suspense fallback={<LoadingScreen />}>
                <AnimatePresence mode="wait">
                  <RouterProvider router={router} />
                </AnimatePresence>
              </Suspense>
            </div>
            <ThemeToggle />
            <NotificationCenter />
          </div>
        </NotificationProvider>
      </AppProvider>
    </AuthProvider>
  );
}
