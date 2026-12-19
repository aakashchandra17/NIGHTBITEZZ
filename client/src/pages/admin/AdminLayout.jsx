import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  Boxes,
  ShoppingBag,
  Users,
  BarChart3,
  Building2,
  Settings,
  LogOut,
  Menu,
  X,
  Shield,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/dashboard/products', label: 'Products', icon: Package },
  { to: '/admin/dashboard/categories', label: 'Categories', icon: Tags },
  { to: '/admin/dashboard/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/dashboard/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/dashboard/customers', label: 'Customers', icon: Users },
  { to: '/admin/dashboard/analytics', label: 'Revenue Analytics', icon: BarChart3 },
  { to: '/admin/dashboard/hostels', label: 'Hostel Management', icon: Building2 },
  { to: '/admin/dashboard/settings', label: 'Store Settings', icon: Settings },
];

export default function AdminLayout() {
  const { admin, logoutAdmin } = useAdminAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-heading font-medium transition-all ${
      isActive
        ? 'bg-gradient-to-r from-[#A855F7]/30 to-[#00D9FF]/20 border border-[#00D9FF]/45 text-white shadow-neon-blue/20'
        : 'text-[#A7AEC2] hover:text-white hover:bg-white/5 border border-transparent'
    }`;

  return (
    <div className="min-h-screen bg-[#050610] text-white flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-72 bg-[#0B1020] border-r border-[#A855F7]/25 z-50 flex flex-col justify-between p-5 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="space-y-6 overflow-y-auto pr-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#A855F7]/20 border border-[#A855F7] flex items-center justify-center">
                <Shield className="w-5 h-5 text-[#00D9FF]" />
              </div>
              <div>
                <p className="font-display font-black text-sm tracking-widest">NIGHTBITEZZ</p>
                <p className="text-[10px] font-heading tracking-widest text-[#A855F7]">
                  COMMAND CENTER
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-[#A7AEC2]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={linkClass}
                >
                  <Icon className="w-4 h-4 text-[#00D9FF]" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10 space-y-3">
          <div className="px-3 py-2 rounded-xl bg-[#101426] border border-white/10">
            <p className="text-xs font-heading font-bold text-white truncate">{admin?.name}</p>
            <p className="text-[11px] text-[#A7AEC2] truncate">{admin?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/40 text-xs font-display font-bold tracking-wider text-[#FF36C9] hover:bg-[#FF36C9]/25 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 bg-[#0B1020]/90 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg bg-[#101426] border border-white/10"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-sm tracking-widest">NIGHTBITEZZ ADMIN</span>
          <span className="w-9" />
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
