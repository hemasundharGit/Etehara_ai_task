import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/services';

const AuthContext = createContext(null);

const storedUser = () => {
  try {
    return JSON.parse(localStorage.getItem('task_manager_user'));
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('task_manager_token'));
  const [user, setUser] = useState(() => storedUser());
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const hydrate = async () => {
      if (!token) {
        setBooting(false);
        return;
      }

      try {
        const { data } = await authApi.me();
        setUser(data.user);
        localStorage.setItem('task_manager_user', JSON.stringify(data.user));
      } catch {
        setToken(null);
        setUser(null);
        localStorage.removeItem('task_manager_token');
        localStorage.removeItem('task_manager_user');
      } finally {
        setBooting(false);
      }
    };

    hydrate();
  }, [token]);

  const persistSession = (session) => {
    localStorage.setItem('task_manager_token', session.token);
    localStorage.setItem('task_manager_user', JSON.stringify(session.user));
    setToken(session.token);
    setUser(session.user);
  };

  const login = useCallback(async (payload) => {
    const { data } = await authApi.login(payload);
    persistSession(data);
    return data.user;
  }, []);

  const signup = useCallback(async (payload) => {
    const { data } = await authApi.signup(payload);
    persistSession(data);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('task_manager_token');
    localStorage.removeItem('task_manager_user');
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      booting,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      login,
      signup,
      logout
    }),
    [token, user, booting, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
