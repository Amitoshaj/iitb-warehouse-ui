import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authApi } from '../api/endpoints';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAdmin: boolean;
  isAuditor: boolean;
  isTechnician: boolean;
  canLoadUnload: boolean;
  canManageUsers: boolean;
  canViewAuditorDashboard: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('iitb_wms_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('iitb_wms_token');
  });
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const currentUser = await authApi.me();
      setUser(currentUser);
      localStorage.setItem('iitb_wms_user', JSON.stringify(currentUser));
    } catch (err) {
      // Token expired or invalid
      setUser(null);
      setToken(null);
      localStorage.removeItem('iitb_wms_token');
      localStorage.removeItem('iitb_wms_user');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, [token]);

  const login = async (username: string, password: string): Promise<User> => {
    const data = await authApi.login(username, password);
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('iitb_wms_token', data.token);
    localStorage.setItem('iitb_wms_user', JSON.stringify(data.user));
    return data.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('iitb_wms_token');
      localStorage.removeItem('iitb_wms_user');
    }
  };

  const role = user?.role;
  const isAdmin = role === 'ADMIN';
  const isAuditor = role === 'AUDITOR';
  const isTechnician = role === 'TECHNICIAN';

  const canLoadUnload = isAdmin || isTechnician;
  const canManageUsers = isAdmin;
  const canViewAuditorDashboard = isAdmin || isAuditor;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        refreshUser,
        isAdmin,
        isAuditor,
        isTechnician,
        canLoadUnload,
        canManageUsers,
        canViewAuditorDashboard,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
