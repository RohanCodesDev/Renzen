import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { Product } from '@/types';

export interface ChecklistItem extends Product {
  weight?: string;
}

interface ChecklistContextValue {
  items: ChecklistItem[];
  totalCount: number;
  isOpen: boolean;
  openChecklist: () => void;
  closeChecklist: () => void;
  isInChecklist: (id: number) => boolean;
  toggleItem: (product: ChecklistItem) => boolean;
  removeItem: (id: number) => void;
  clearChecklist: () => void;
}

const STORAGE_KEY = 'paramanna_checklist';
const ChecklistContext = createContext<ChecklistContextValue | null>(null);

export function ChecklistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          setItems(JSON.parse(saved));
        }
      } catch (e) {
        console.warn('Could not read checklist from localStorage', e);
      } finally {
        setIsLoaded(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('Could not write checklist to localStorage', e);
    }
  }, [items, isLoaded]);

  const openChecklist = useCallback(() => setIsOpen(true), []);
  const closeChecklist = useCallback(() => setIsOpen(false), []);

  const isInChecklist = useCallback(
    (id: number) => items.some((item) => item.id === id),
    [items]
  );

  const toggleItem = useCallback((product: ChecklistItem) => {
    let added = false;
    setItems((prev) => {
      const exists = prev.some((i) => i.id === product.id);
      if (exists) {
        added = false;
        return prev.filter((i) => i.id !== product.id);
      }
      added = true;
      return [...prev, product];
    });
    return added;
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearChecklist = useCallback(() => {
    setItems([]);
  }, []);

  const contextValue = useMemo(
    () => ({
      items,
      totalCount: items.length,
      isOpen,
      openChecklist,
      closeChecklist,
      isInChecklist,
      toggleItem,
      removeItem,
      clearChecklist,
    }),
    [
      items,
      isOpen,
      openChecklist,
      closeChecklist,
      isInChecklist,
      toggleItem,
      removeItem,
      clearChecklist,
    ]
  );

  return (
    <ChecklistContext.Provider value={contextValue}>
      {children}
    </ChecklistContext.Provider>
  );
}

export function useChecklist() {
  const ctx = useContext(ChecklistContext);
  if (!ctx) throw new Error('useChecklist must be used within ChecklistProvider');
  return ctx;
}
