import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { LogOut } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export type AuthModalMode = 'signin' | 'signup';

export interface AuthUserSummary {
  id: string;
  name?: string | null;
  email?: string | null;
  role?: string;
}

interface AuthContextType {
  user: AuthUserSummary | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  authMode: AuthModalMode;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  setAuthMode: (mode: AuthModalMode) => void;
  refreshSession: (data?: { name?: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status, update } = useSession();
  const { showToast } = useToast();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthModalMode>('signin');

  const sessionUserId = session?.user?.id || '';
  const sessionUserName = session?.user?.name;
  const sessionUserEmail = session?.user?.email;
  const sessionUserRole = session?.user?.role || 'customer';

  const user = useMemo(
    () =>
      status === 'authenticated' && session?.user
        ? {
            id: sessionUserId,
            name: sessionUserName,
            email: sessionUserEmail,
            role: sessionUserRole,
          }
        : null,
    [status, session?.user, sessionUserId, sessionUserName, sessionUserEmail, sessionUserRole]
  );

  const openAuthModal = useCallback((mode: AuthModalMode = 'signin') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const refreshSession = useCallback(
    async (data?: { name?: string }) => {
      await update(data);
    },
    [update]
  );

  const logout = useCallback(async () => {
    await signOut({ redirect: false });
    showToast('Signed out cleanly', <LogOut size={15} />);
  }, [showToast]);

  const contextValue = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated' && Boolean(user),
      isAuthModalOpen,
      authMode,
      openAuthModal,
      closeAuthModal,
      setAuthMode,
      refreshSession,
      logout,
    }),
    [
      user,
      status,
      isAuthModalOpen,
      authMode,
      openAuthModal,
      closeAuthModal,
      refreshSession,
      logout,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
