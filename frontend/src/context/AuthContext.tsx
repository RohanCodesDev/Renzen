import React, { createContext, useContext, useState } from 'react';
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

  const user =
    status === 'authenticated' && session?.user
      ? {
          id: session.user.id || '',
          name: session.user.name,
          email: session.user.email,
          role: session.user.role || 'customer',
        }
      : null;

  const openAuthModal = (mode: AuthModalMode = 'signin') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const refreshSession = async (data?: { name?: string }) => {
    await update(data);
  };

  const logout = async () => {
    await signOut({ redirect: false });
    showToast('Signed out cleanly', <LogOut size={15} />);
  };

  return (
    <AuthContext.Provider
      value={{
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
      }}
    >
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
