import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMe } from '../api/auth';
import { listOrganizations } from '../api/organizations';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [org, setOrg] = useState(() => {
    try { return JSON.parse(localStorage.getItem('org')) || null; } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) { setLoading(false); return; }
    getMe()
      .then(async ({ data }) => {
        setUser(data.data);
        // If no org is in localStorage yet, try to load from server
        if (!localStorage.getItem('org')) {
          try {
            const orgsRes = await listOrganizations();
            const orgs = orgsRes.data.data;
            if (orgs && orgs.length > 0) {
              localStorage.setItem('org', JSON.stringify(orgs[0]));
              setOrg(orgs[0]);
            }
          } catch { /* no orgs */ }
        }
      })
      .catch(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      })
      .finally(() => setLoading(false));
  }, []);

  const signIn = useCallback((accessToken, refreshToken, userData) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setUser(userData);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('org');
    setUser(null);
    setOrg(null);
  }, []);

  const selectOrg = useCallback((orgData) => {
    localStorage.setItem('org', JSON.stringify(orgData));
    setOrg(orgData);
  }, []);

  return (
    <AuthContext.Provider value={{ user, org, loading, signIn, signOut, selectOrg, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
