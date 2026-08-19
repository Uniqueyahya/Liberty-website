import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../../components/common/BrandLogo';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');
  const from = redirectParam || (location.state as any)?.from?.pathname || (email.toLowerCase().includes('admin') ? '/admin' : '/');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await login(email, password);
      const targetPath = redirectParam || (email.toLowerCase().includes('admin') ? '/admin' : from);
      navigate(targetPath, { replace: true });
    } catch {
      // handled by context toast
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (testEmail: string, testPass: string) => {
    setEmail(testEmail);
    setPassword(testPass);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-lg border border-gray-200 max-w-md w-full p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <BrandLogo className="justify-center mb-2" />
          <h1 className="font-extrabold text-2xl text-gray-900">
            Sign In
          </h1>
          <p className="text-xs text-gray-500">
            Access your orders, saved addresses, and wishlist
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full text-xs p-3 pl-9 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                Password
              </label>
              <Link to="/contact" className="text-[11px] text-[#1E40AF] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs p-3 pl-9 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-6 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Test Fill Options */}
        <div className="p-3.5 rounded-md bg-[#F8F9FA] border border-gray-200 space-y-2">
          <p className="text-[11px] font-bold text-gray-600 uppercase tracking-wider">
            Quick Fill Test Accounts:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickFill('customer@example.com', 'Customer123!')}
              className="py-1.5 px-2 rounded bg-white hover:bg-gray-100 border border-gray-200 text-gray-800 text-[11px] font-bold text-center"
            >
              Customer (Emeka)
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('ada@example.com', 'Customer123!')}
              className="py-1.5 px-2 rounded bg-white hover:bg-gray-100 border border-gray-200 text-gray-800 text-[11px] font-bold text-center"
            >
              Customer (Adaeze)
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('tunde@example.com', 'Customer123!')}
              className="py-1.5 px-2 rounded bg-white hover:bg-gray-100 border border-gray-200 text-gray-800 text-[11px] font-bold text-center"
            >
              Customer (Tunde)
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('admin@libertyelectronics.ng', 'AdminLiberty2026!')}
              className="py-1.5 px-2 rounded bg-gray-900 hover:bg-gray-800 text-white text-[11px] font-bold text-center"
            >
              Admin Portal
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-gray-500 pt-2 border-t border-gray-100">
          <span>Don't have an account yet? </span>
          <Link to="/register" className="font-bold text-[#1E40AF] hover:underline">
            Register now
          </Link>
        </div>
      </div>
    </div>
  );
};
