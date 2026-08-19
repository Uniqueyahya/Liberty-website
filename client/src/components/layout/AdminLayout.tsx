import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  Boxes,
  Users,
  Star,
  Tag,
  Settings,
  ShieldAlert,
  LogOut,
  ChevronRight,
  Menu,
  X,
  Store,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/BrandLogo';

export const AdminLayout: React.FC = () => {
  const { user, isAdmin, loading, login, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState('admin@libertyelectronics.ng');
  const [adminPassword, setAdminPassword] = useState('AdminLiberty2026!');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#111827] text-white">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const handleAdminDirectLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setAuthLoading(true);
      setAuthError(null);
      await login(adminEmail, adminPassword);
    } catch (err: any) {
      setAuthError(err.message || 'Admin authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#111827] text-white p-4 sm:p-6">
        <div className="bg-[#1F2937] border border-gray-700 rounded-lg max-w-md w-full p-8 space-y-6">
          <div className="text-center space-y-2">
            <BrandLogo variant="white" className="justify-center mb-2" />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-blue-900/50 border border-blue-700 text-blue-300 text-xs font-bold uppercase">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Admin Authentication Required</span>
            </div>
            <h1 className="text-xl font-bold text-white pt-1">
              Liberty Admin Portal
            </h1>
            <p className="text-xs text-gray-400">
              {user
                ? `Logged in as customer (${user.email}). Administrative credentials required.`
                : 'Sign in with your store management credentials.'}
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded bg-red-900/50 border border-red-700 text-red-200 text-xs text-center">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminDirectLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full text-xs p-3 rounded-md bg-[#111827] border border-gray-700 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full text-xs p-3 rounded-md bg-[#111827] border border-gray-700 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 px-6 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50"
            >
              {authLoading ? 'Authenticating...' : 'Sign In to Admin Portal'}
            </button>
          </form>

          {/* Quick Demo Login */}
          <div className="pt-2 border-t border-gray-700 space-y-3">
            <button
              type="button"
              onClick={() => {
                setAdminEmail('admin@libertyelectronics.ng');
                setAdminPassword('AdminLiberty2026!');
                setTimeout(() => handleAdminDirectLogin(), 50);
              }}
              disabled={authLoading}
              className="w-full py-2.5 px-4 rounded-md bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 font-bold text-xs transition-colors flex items-center justify-center gap-2"
            >
              <span>Quick Fill Admin Account</span>
            </button>

            <div className="flex justify-between items-center text-xs text-gray-400 pt-1">
              <Link to="/" className="hover:text-white transition-colors">
                Return to Storefront
              </Link>
              <Link to="/login" className="text-blue-400 hover:underline">
                Standard Login Page
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const menuItems = [
    { title: 'Dashboard', path: '/admin', icon: LayoutDashboard, exact: true },
    { title: 'Products', path: '/admin/products', icon: Package },
    { title: 'Categories', path: '/admin/categories', icon: Layers },
    { title: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { title: 'Inventory', path: '/admin/inventory', icon: Boxes },
    { title: 'Customers', path: '/admin/customers', icon: Users },
    { title: 'Reviews', path: '/admin/reviews', icon: Star },
    { title: 'Coupons', path: '/admin/coupons', icon: Tag },
    { title: 'Messages', path: '/admin/messages', icon: MessageSquare },
    { title: 'Settings', path: '/admin/settings', icon: Settings },
    { title: 'Audit Logs', path: '/admin/audit-logs', icon: ShieldAlert },
  ];

  const isActive = (itemPath: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === itemPath;
    }
    return location.pathname.startsWith(itemPath);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col md:flex-row text-xs">
      {/* Sidebar for Desktop (Solid Slate) */}
      <aside className="hidden md:flex flex-col w-64 bg-[#111827] text-gray-300 border-r border-gray-800 shrink-0 min-h-screen">
        {/* Top Header */}
        <div className="h-16 flex items-center px-6 border-b border-gray-800">
          <BrandLogo variant="white" />
        </div>

        {/* Navigation Menu Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path, item.exact);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md font-medium text-xs transition-colors ${
                  active
                    ? 'bg-[#1E40AF] text-white font-bold'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.title}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-800 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-gray-400 hover:text-white hover:bg-gray-800 rounded-md transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>Storefront</span>
          </Link>

          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/40 rounded-md transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-8 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-md"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-sm text-gray-900">
              Staff Portal
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="font-bold text-xs text-gray-900">
                {user?.firstName} {user?.lastName}
              </p>
              <span className="text-[10px] font-mono uppercase bg-blue-50 text-[#1E40AF] px-1.5 py-0.5 rounded font-bold">
                {user?.role}
              </span>
            </div>

            <button
              onClick={logout}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded-md"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page View Container */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileSidebarOpen(false)} />
          <div className="relative w-64 bg-[#111827] text-gray-300 flex flex-col h-full z-10">
            <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800">
              <BrandLogo variant="white" />
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-xs ${
                    isActive(item.path, item.exact)
                      ? 'bg-[#1E40AF] text-white font-bold'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.title}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};
