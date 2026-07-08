import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';

const HomePage = lazy(() => import('./pages/HomePage'));
const StudyPage = lazy(() => import('./pages/StudyPage'));
const MemoryPage = lazy(() => import('./pages/MemoryPage'));
const CreationPage = lazy(() => import('./pages/CreationPage'));
const LifePage = lazy(() => import('./pages/LifePage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Suspense fallback={<PageLoader />}><HomePage /></Suspense>} />
        <Route path="/study" element={<Suspense fallback={<PageLoader />}><StudyPage /></Suspense>} />
        <Route path="/memory" element={<Suspense fallback={<PageLoader />}><MemoryPage /></Suspense>} />
        <Route path="/creation" element={<Suspense fallback={<PageLoader />}><CreationPage /></Suspense>} />
        <Route path="/life" element={<Suspense fallback={<PageLoader />}><LifePage /></Suspense>} />
        <Route path="/dashboard" element={<Suspense fallback={<PageLoader />}><DashboardPage /></Suspense>} />
        <Route path="/settings" element={<Suspense fallback={<PageLoader />}><SettingsPage /></Suspense>} />
      </Route>
    </Routes>
  );
}

export default App;
