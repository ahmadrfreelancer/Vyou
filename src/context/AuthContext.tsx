import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../services/api';
import { AvatarConfig } from '../components/avatar/avatarOptions';

export interface SessionUser {
  _id: string;
  fullName: string;
  username: string;
  email: string;
  role: 'freelancer' | 'client' | 'admin';
  status: string;
}

interface SessionData {
  user: SessionUser;
  avatar: { avatarConfig: AvatarConfig; status: string; rejectionReason?: string | null } | null;
  profile: any;
  verificationStatus: string | null;
  unreadNotifications: number;
}

interface AuthContextValue {
  user: SessionUser | null;
  avatar: SessionData['avatar'];
  profile: any;
  verificationStatus: string | null;
  unreadNotifications: number;
  loading: boolean;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        const res = await apiRequest<SessionData & { authenticated?: boolean }>('/auth/session');
        if (!res.data?.user) return null;
        return res.data;
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 30_000,
  });

  const refreshSession = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const logout = useCallback(async () => {
    await apiRequest('/auth/logout', { method: 'POST' });
    queryClient.setQueryData(['auth', 'me'], null);
    queryClient.clear();
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{
        user: data?.user ?? null,
        avatar: data?.avatar ?? null,
        profile: data?.profile ?? null,
        verificationStatus: data?.verificationStatus ?? null,
        unreadNotifications: data?.unreadNotifications ?? 0,
        loading: isLoading,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

// ---------- TOAST CONTEXT ----------
interface ToastItem {
  id: string;
  title: string;
  type: 'success' | 'error' | 'info';
}

const ToastContext = createContext<{
  toast: (title: string, type?: ToastItem['type']) => void;
} | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback((title: string, type: ToastItem['type'] = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setItems((prev) => [...prev, { id, title, type }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  useEffect(() => {
    return () => setItems([]);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none" aria-live="polite">
        {items.map((item) => (
          <div
            key={item.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl border text-sm font-medium shadow-lg bg-white transition-all ${
              item.type === 'error'
                ? 'border-[#DC5353]/30 text-[#DC5353]'
                : item.type === 'info'
                ? 'border-[#3478D4]/30 text-[#3478D4]'
                : 'border-[#159B72]/30 text-[#159B72]'
            }`}
          >
            {item.title}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
