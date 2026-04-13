'use client';

import React, {createContext, useContext, useState, useEffect} from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'BORROWER';
  phone?: string;
  bio?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // First try to get token from localStorage as backup (only in browser)
      let storedToken: string | null = null;
      let storedUser: string | null = null;
      
      if (typeof window !== 'undefined') {
        storedToken = localStorage.getItem('auth_token');
        storedUser = localStorage.getItem('auth_user');
      }
      
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        setUser(data.data.user);
        setToken(data.data.token);
        // Store in localStorage for persistence
        if (typeof window !== 'undefined') {
          localStorage.setItem('auth_token', data.data.token);
          localStorage.setItem('auth_user', JSON.stringify(data.data.user));
        }
      } else if (storedToken && storedUser) {
        // If /api/auth/me fails but we have stored auth, use that
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Auth check error:', error);
      // If fetch fails, try localStorage
      if (typeof window !== 'undefined') {
        const storedToken = localStorage.getItem('auth_token');
        const storedUser = localStorage.getItem('auth_user');
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email, password}),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }

    const data = await response.json();
    setUser(data.data.user);
    setToken(data.data.token);
    // Store in localStorage for persistence (only in browser)
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', data.data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.data.user));
    }
  };

  const register = async (email: string, password: string, name: string) => {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email, password, name}),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Registration failed');
    }

    const data = await response.json();
    setUser(data.data.user);
    setToken(data.data.token);
    // Store in localStorage for persistence (only in browser)
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', data.data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.data.user));
    }
  };

  const logout = async () => {
    await fetch('/api/auth/logout', {method: 'POST'});
    setUser(null);
    setToken(null);
    // Clear localStorage (only if in browser)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    }
  };

  return (
    <AuthContext.Provider value={{user, token, isLoading, login, register, logout, checkAuth}}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
