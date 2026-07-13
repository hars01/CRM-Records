'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { useRouter, usePathname } from 'next/navigation';

const AuthContext = createContext();
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = Cookies.get('token');
      if (!token) {
        setLoading(false);
        if (pathname !== '/login') router.push('/login');
        return;
      }

      const res = await fetch(`${API_URL}/api/v1/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (data.success) {
        setUser(data.data);
        if (pathname === '/login') router.push('/');
      } else {
        Cookies.remove('token');
        if (pathname !== '/login') router.push('/login');
      }
    } catch (error) {
      Cookies.remove('token');
      if (pathname !== '/login') router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const login = (token, userData) => {
    Cookies.set('token', token, { expires: 30 });
    setUser(userData);
    router.push('/');
  };

  const logout = () => {
    Cookies.remove('token');
    setUser(null);
    router.push('/login');
  };

  if (loading) {
    return null; // Or a loading spinner
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
