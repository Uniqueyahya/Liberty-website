import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { UserDTO } from '@shared/types';
import { useToast } from './ToastContext';

interface AuthContextType {
  user: UserDTO | null;
  loading: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { success, error } = useToast();

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.data?.user) {
        setUser(res.data.data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user: userData, token } = res.data.data;
      if (token) {
        localStorage.setItem('liberty_token', token);
      }
      setUser(userData);
      success(`Welcome back, ${userData.firstName}!`);
    } catch (err: any) {
      error(err.message || 'Login failed');
      throw err;
    }
  };

  const register = async (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) => {
    try {
      const res = await api.post('/auth/register', data);
      const { user: userData, token } = res.data.data;
      if (token) {
        localStorage.setItem('liberty_token', token);
      }
      setUser(userData);
      success(`Account created successfully! Welcome, ${userData.firstName}.`);
    } catch (err: any) {
      error(err.message || 'Registration failed');
      throw err;
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    } finally {
      localStorage.removeItem('liberty_token');
      setUser(null);
      success('Logged out successfully.');
    }
  };

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  const isStaff = user?.role === 'STAFF' || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        isStaff,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
