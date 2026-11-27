import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

// Auth
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

//Token
  useEffect(() => {
    const token = localStorage.getItem('job_tracker_token');
    if (!token) { setLoading(false); return; }
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => { localStorage.removeItem('job_tracker_token'); setUser(null); })
      .finally(() => setLoading(false));
  }, []);


//Saved Value
  const value = useMemo(() => ({
    user, loading,
    async login(credentials) {
      const { data } = await api.post('/auth/login', credentials);
      localStorage.setItem('job_tracker_token', data.token);
      setUser(data.user);
      return data.user;
    },  
    async register(details) {
      const { data } = await api.post('/auth/register', details);
      localStorage.setItem('job_tracker_token', data.token);
      setUser(data.user);
      return data.user;
    },
    logout() {
      localStorage.removeItem('job_tracker_token');
      setUser(null);
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
