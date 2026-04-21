import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Car,
  ClipboardList,
  Package,
  FileText,
  CreditCard,
  LogOut,
  Wrench,
} from 'lucide-react';
import { getUser, getRefreshToken, clearAuth } from '../lib/auth';
import { authService } from '../services/auth';

const navItems = [
  { to: '/dashboard', label: 'İdarə Paneli', icon: LayoutDashboard },
  { to: '/customers', label: 'Müştərilər', icon: Users },
  { to: '/vehicles', label: 'Nəqliyyat', icon: Car },
  { to: '/job-orders', label: 'İş Sifarişləri', icon: ClipboardList },
  { to: '/inventory', label: 'Anbar', icon: Package },
  { to: '/invoices', label: 'Fakturalar', icon: FileText },
  { to: '/payments', label: 'Ödənişlər', icon: CreditCard },
];

export function DashboardLayout() {
  const navigate = useNavigate();
  const user = getUser();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        await authService.logout({ refreshToken });
      }
    } catch {
      // ignore
    } finally {
      clearAuth();
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <aside className="fixed left-0 top-0 h-full w-64 bg-[#111] border-r border-[#1e1e1e] z-40 flex flex-col">
        <div className="px-6 py-6 border-b border-[#1e1e1e]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center">
              <Wrench size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">GarageX</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-white/5 text-white'
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-[#1e1e1e]">
          <div className="px-4 py-2 mb-2">
            <p className="text-sm font-medium text-white truncate">{user?.fullName ?? 'İstifadəçi'}</p>
            <p className="text-xs text-gray-600 truncate">{user?.email ?? ''}</p>
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:text-red-400 hover:bg-red-500/5 transition-all duration-200"
          >
            <LogOut size={18} />
            {loggingOut ? 'Çıxılır...' : 'Çıxış'}
          </button>
        </div>
      </aside>

      <main className="ml-64 min-h-screen">
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
