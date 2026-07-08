import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LayoutDashboard, Settings, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const NAV_ITEMS = [
  { id: 'study', nameZh: '学习舱', nameEn: 'Study', route: '/study', icon: '🎯' },
  { id: 'memory', nameZh: '记忆舱', nameEn: 'Memory', route: '/memory', icon: '📖' },
  { id: 'creation', nameZh: '创造舱', nameEn: 'Create', route: '/creation', icon: '✍️' },
  { id: 'life', nameZh: '生活舱', nameEn: 'Life', route: '/life', icon: '🌿' },
];

export default function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (route: string) => location.pathname === route;

  const linkClass = (route: string, mobile = false) =>
    `flex items-center gap-2 transition-all duration-200 ${
      mobile
        ? 'px-4 py-3 rounded-xl text-base w-full'
        : 'px-3 py-1.5 rounded-lg text-sm'
    } ${
      isActive(route)
        ? 'bg-white/15 text-white'
        : 'text-white/60 hover:text-white hover:bg-white/10'
    }`;

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-[#0f0f23]/60 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-3 md:px-6 lg:px-8 flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-white hover:text-white/80 transition-colors flex-shrink-0">
            <span className="text-xl">🚀</span>
            <span className="font-bold text-base sm:text-lg">Space OS</span>
          </Link>

          {/* Desktop Pod Tabs */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <Link key={item.id} to={item.route} className={linkClass(item.route)}>
                <span className="text-base">{item.icon}</span>
                <span className="hidden lg:inline">{item.nameZh}</span>
              </Link>
            ))}
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-2">
            <Link to="/dashboard" className={`p-2 rounded-lg transition-all duration-200 ${isActive('/dashboard') ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}`} title="全局看板">
              <LayoutDashboard size={18} />
            </Link>
            <Link to="/settings" className={`p-2 rounded-lg transition-all duration-200 ${isActive('/settings') ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}`} title="设置">
              <Settings size={18} />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-white/80 hover:bg-white/10 transition-colors"
            aria-label="菜单"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile Slide-out Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          {/* Menu Panel */}
          <div className="absolute top-14 right-0 w-64 max-w-[80vw] h-[calc(100vh-3.5rem)] bg-[#0f0f23]/95 backdrop-blur-xl border-l border-white/10 p-4 flex flex-col gap-2 animate-slide-up overflow-y-auto">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.id}
                to={item.route}
                onClick={() => setMobileOpen(false)}
                className={linkClass(item.route, true)}
              >
                <span className="text-xl">{item.icon}</span>
                <div>
                  <div className="font-medium">{item.nameZh}</div>
                  <div className="text-xs text-white/40">{item.nameEn} Pod</div>
                </div>
              </Link>
            ))}
            <hr className="border-white/10 my-2" />
            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive('/dashboard') ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
            >
              <LayoutDashboard size={18} />
              <span className="font-medium">全局看板</span>
            </Link>
            <Link
              to="/settings"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive('/settings') ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
            >
              <Settings size={18} />
              <span className="font-medium">设置</span>
            </Link>
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden backdrop-blur-md bg-[#0f0f23]/80 border-t border-white/10 safe-area-bottom">
        <div className="flex items-center justify-around h-14 px-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.id}
              to={item.route}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg min-w-[48px] transition-all ${
                isActive(item.route) ? 'text-white' : 'text-white/50'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-[10px] leading-tight">{item.nameZh}</span>
            </Link>
          ))}
          <Link
            to="/dashboard"
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg min-w-[48px] transition-all ${
              isActive('/dashboard') ? 'text-white' : 'text-white/50'
            }`}
          >
            <LayoutDashboard size={18} />
            <span className="text-[10px] leading-tight">看板</span>
          </Link>
        </div>
      </div>
    </>
  );
}
