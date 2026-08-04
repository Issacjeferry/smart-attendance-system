import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AxiosError } from 'axios';
import { UserRole } from '../types';
import api from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  profileImage?: string | null;
  rollNumber?: string | null;
  employeeId?: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Restore session on refresh
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      const data = response.data;

      const loggedUser: User = {
        id: data.id.toString(),
        name: data.name,
        email: data.email,
        role: data.role,
        department: data.department,
        profileImage: data.profileImage,
        rollNumber: data.rollNumber,
        employeeId: data.employeeId,
      };

      setUser(loggedUser);
      setToken(data.token);

      localStorage.setItem('user', JSON.stringify(loggedUser));
      localStorage.setItem('token', data.token);

      switch (data.role) {
        case UserRole.STUDENT:
          navigate('/student/dashboard');
          break;
        case UserRole.ADMIN:
          navigate('/admin/dashboard');
          break;
        case UserRole.FACULTY:
          navigate('/dashboard');
          break;
        case UserRole.HOD:
          navigate('/admin/dashboard');
          break;
        default:
          navigate('/dashboard');
      }
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      throw new Error(axiosError.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.clear();
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
