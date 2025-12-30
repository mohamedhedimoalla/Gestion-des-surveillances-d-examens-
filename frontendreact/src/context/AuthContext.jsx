// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import client from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check session persistence on load
  useEffect(() => {
    const checkAuth = async () => {
      setLoading(true);
      try {
        const res = await client.get('/me');
        setUser(res.data || null);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await client.post('/dashboard', { email, password });
      setUser(res.data);
      return { success: true };
    } catch (err) {
      console.error('Login error', err.response || err);
      return {
        success: false,
        message: err.response?.data?.error || 'Échec de la connexion'
      };
    }
  };

  const logout = async () => {
    try {
      await client.post('/logout');
    } catch (err) {
      console.error('Logout error', err);
      // continue to clear local state even if server logout failed
    } finally {
      setUser(null);
    }
  };

  const refreshUser = async () => {
    try {
      const res = await client.get('/me');
      setUser(res.data || null);
    } catch (err) {
      console.error("Refresh error", err);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
