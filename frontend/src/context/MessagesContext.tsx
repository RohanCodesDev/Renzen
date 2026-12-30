import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback, useMemo } from 'react';
import { useSession } from 'next-auth/react';

export interface MessageQuery {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

interface MessagesContextType {
  queries: MessageQuery[];
  addQuery: (query: Omit<MessageQuery, 'id' | 'createdAt' | 'isRead'>) => Promise<boolean>;
  markAsRead: (id: string) => Promise<void>;
  refreshMessages: () => Promise<void>;
  unreadCount: number;
}

const MessagesContext = createContext<MessagesContextType | undefined>(undefined);

export function MessagesProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [queries, setQueries] = useState<MessageQuery[]>([]);
  const isAdmin = status === 'authenticated' && (session?.user as { role?: string } | undefined)?.role === 'admin';

  const refreshMessages = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const res = await fetch('/api/messages');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setQueries(data);
        }
      }
    } catch (err) {
      console.error('Failed to load messages', err);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (status !== 'authenticated' || !isAdmin) return;
    let cancelled = false;
    fetch('/api/messages')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) {
          setQueries(data);
        }
      })
      .catch((err) => {
        if (!cancelled) console.error('Failed to load messages', err);
      });
    return () => {
      cancelled = true;
    };
  }, [status, isAdmin]);

  const addQuery = useCallback(async (query: Omit<MessageQuery, 'id' | 'createdAt' | 'isRead'>): Promise<boolean> => {
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(query),
      });
      if (res.ok) {
        const newMessage = await res.json();
        setQueries((prev) => [newMessage, ...prev]);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to send message', err);
      return false;
    }
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'PUT',
      });
      if (res.ok) {
        setQueries((prev) => prev.map((q) => (q.id === id ? { ...q, isRead: true } : q)));
      }
    } catch (err) {
      console.error('Failed to mark as read', err);
    }
  }, []);

  const visibleQueries = useMemo(() => (isAdmin ? queries : []), [isAdmin, queries]);
  const unreadCount = useMemo(
    () => visibleQueries.filter((q) => !q.isRead).length,
    [visibleQueries]
  );

  const contextValue = useMemo(
    () => ({
      queries: visibleQueries,
      addQuery,
      markAsRead,
      refreshMessages,
      unreadCount,
    }),
    [visibleQueries, addQuery, markAsRead, refreshMessages, unreadCount]
  );

  return (
    <MessagesContext.Provider value={contextValue}>
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessages() {
  const context = useContext(MessagesContext);
  if (context === undefined) {
    throw new Error('useMessages must be used within a MessagesProvider');
  }
  return context;
}
