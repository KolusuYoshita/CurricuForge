import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { AuthState, User } from '../types';
import { authService } from '../services';
import api from '../services/api';
import toast from 'react-hot-toast';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  register: (data: { fullName: string; email: string; password: string; confirmPassword: string }) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: { fullName: string }) => Promise<void>;
}

type Action =
  | { type: 'SET_USER'; payload: { user: User; token: string; refreshToken: string } }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'UPDATE_USER'; payload: User };

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token'),
  refreshToken: localStorage.getItem('refreshToken'),
  isAuthenticated: false,
  loading: true,
};

const authReducer = (state: AuthState, action: Action): AuthState => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, ...action.payload, isAuthenticated: true, loading: false };
    case 'LOGOUT':
      return { ...initialState, token: null, refreshToken: null, loading: false };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'UPDATE_USER':
      return { ...state, user: action.payload };
    default:
      return state;
  }
};

const isTokenExpiredOrExpiring = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now() + 60000;
  } catch {
    return true;
  }
};

const SESSION_TIMEOUT_MS = 8 * 60 * 60 * 1000;

const isSessionTimedOut = (): boolean => {
  const lastActive = localStorage.getItem('lastActive');
  if (!lastActive) return false;
  return Date.now() - parseInt(lastActive) > SESSION_TIMEOUT_MS;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const initAuth = async () => {
      let token = localStorage.getItem('token');
      const refreshToken = localStorage.getItem('refreshToken');

      if (!token && !refreshToken) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }

      if (isSessionTimedOut()) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('lastActive');
        dispatch({ type: 'LOGOUT' });
        toast.error('Your session has expired. Please log in again.');
        return;
      }

      if ((!token || isTokenExpiredOrExpiring(token)) && refreshToken) {
        try {
          const { data } = await api.post('/auth/refresh-token', { refreshToken });
          token = data.token;
          localStorage.setItem('token', data.token);
          localStorage.setItem('refreshToken', data.refreshToken);
        } catch {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          dispatch({ type: 'LOGOUT' });
          return;
        }
      }

      if (!token) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }

      try {
        const res = await authService.getMe();
        dispatch({
          type: 'SET_USER',
          payload: {
            user: res.data.user,
            token,
            refreshToken: localStorage.getItem('refreshToken') || '',
          },
        });
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        dispatch({ type: 'LOGOUT' });
      }
    };
    initAuth();
  }, []);

  const setSession = (token: string, refreshToken: string, user: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('lastActive', Date.now().toString());
    dispatch({ type: 'SET_USER', payload: { user, token, refreshToken } });
  };

  const login = async (email: string, password: string) => {
    const res = await authService.login(email, password);
    const { token, refreshToken, user } = res.data;
    setSession(token, refreshToken, user);
    toast.success(`Welcome back, ${user.fullName}!`);
  };

  const loginWithGoogle = async (credential: string) => {
    const res = await authService.googleAuth(credential);
    const { token, refreshToken, user } = res.data;
    setSession(token, refreshToken, user);
    toast.success(`Welcome, ${user.fullName}!`);
  };

  const register = async (formData: { fullName: string; email: string; password: string; confirmPassword: string }) => {
    const res = await authService.register(formData);
    const { token, refreshToken, user } = res.data;
    setSession(token, refreshToken, user);
    toast.success('Account created successfully!');
  };

  const logout = async () => {
    try { await authService.logout(); } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('lastActive');
    dispatch({ type: 'LOGOUT' });
    toast.success('Logged out successfully');
  };

  const updateProfile = async (profileData: { fullName: string }) => {
    const res = await authService.updateProfile(profileData);
    dispatch({ type: 'UPDATE_USER', payload: res.data.user });
    toast.success('Profile updated!');
  };

  return (
    <AuthContext.Provider value={{ ...state, login, loginWithGoogle, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
