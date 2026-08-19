import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../../components/common/BrandLogo';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await register({
        firstName,
        lastName,
        email,
        phone,
        password,
      });
      navigate('/', { replace: true });
    } catch {
      // handled by toast
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-lg border border-gray-200 max-w-md w-full p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <BrandLogo className="justify-center mb-2" />
          <h1 className="font-extrabold text-2xl text-gray-900">
            Create Account
          </h1>
          <p className="text-xs text-gray-500">
            Join Liberty Electronics for fast checkout and order tracking
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold uppercase tracking-wider text-gray-700 mb-1">
                First Name *
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>
            <div>
              <label className="block font-bold uppercase tracking-wider text-gray-700 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
            />
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-gray-700 mb-1">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 08031234567"
              className="w-full p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
            />
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-gray-700 mb-1">
              Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-6 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-gray-500 pt-2 border-t border-gray-100">
          <span>Already have an account? </span>
          <Link to="/login" className="font-bold text-[#1E40AF] hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
