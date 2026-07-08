import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import BackgroundLayer from './BackgroundLayer';

export default function AppLayout() {
  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <BackgroundLayer />
      <Navbar />
      <main className="pt-14 pb-4 px-3 md:px-6 lg:px-8 max-w-7xl mx-auto animate-fade-in">
        <Outlet />
      </main>
    </div>
  );
}
