import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { Product } from '@/data';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface AppliedCouponRule {
  code: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderAmount: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  discount: number;
  totalPrice: number;
  appliedCoupon: string | null;
  freeShippingThreshold: number;
  flatShippingFee: number;
  shippingFee: number;
  amountNeededForFreeShipping: number;
  isFreeShipping: boolean;
  sandboxOrdersEnabled: boolean;
  announcementText: string | null;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (id: number) => void;
  updateQty: (id: number, qty: number) => void;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  clearCart: () => void;
}

const DEFAULT_FREE_SHIPPING_THRESHOLD = 499;
const DEFAULT_FLAT_SHIPPING_FEE = 60;

const FALLBACK_COUPONS: Record<string, AppliedCouponRule> = {
  RENZEN20: { code: 'RENZEN20', discountType: 'percent', discountValue: 20, minOrderAmount: 0 },
  PARAMANNA10: { code: 'PARAMANNA10', discountType: 'percent', discountValue: 10, minOrderAmount: 0 },
  PARAMANNO10: { code: 'PARAMANNO10', discountType: 'percent', discountValue: 10, minOrderAmount: 0 },
  FIRSTORDER: { code: 'FIRSTORDER', discountType: 'percent', discountValue: 15, minOrderAmount: 0 },
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [appliedCouponRule, setAppliedCouponRule] = useState<AppliedCouponRule | null>(null);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(DEFAULT_FREE_SHIPPING_THRESHOLD);
  const [flatShippingFee, setFlatShippingFee] = useState(DEFAULT_FLAT_SHIPPING_FEE);
  const [sandboxOrdersEnabled, setSandboxOrdersEnabled] = useState(true);
  const [announcementText, setAnnouncementText] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Hydrate cart + coupon rule from localStorage and fetch live store rules from Neon DB
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedCart = localStorage.getItem('house_of_paramanno_cart');
        const savedCoupon = localStorage.getItem('house_of_paramanno_coupon');
        if (savedCart) {
          setItems(JSON.parse(savedCart));
        }
        if (savedCoupon) {
          try {
            const parsed = JSON.parse(savedCoupon);
            if (parsed && typeof parsed.code === 'string') {
              setAppliedCouponRule(parsed as AppliedCouponRule);
            }
          } catch {
            const upper = savedCoupon.trim().toUpperCase();
            if (FALLBACK_COUPONS[upper]) {
              setAppliedCouponRule(FALLBACK_COUPONS[upper]);
            }
          }
        }
      } catch (e) {
        console.warn('Could not read cart from localStorage', e);
      } finally {
        setIsLoaded(true);
      }
    }, 0);

    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg) => {
        if (!cfg) return;
        if (typeof cfg.freeShippingThreshold === 'number' && cfg.freeShippingThreshold >= 0) {
          setFreeShippingThreshold(cfg.freeShippingThreshold);
        }
        if (typeof cfg.flatShippingFee === 'number' && cfg.flatShippingFee >= 0) {
          setFlatShippingFee(cfg.flatShippingFee);
        }
        if (typeof cfg.sandboxOrdersEnabled === 'boolean') {
          setSandboxOrdersEnabled(cfg.sandboxOrdersEnabled);
        }
        setAnnouncementText(typeof cfg.announcementText === 'string' && cfg.announcementText.trim() ? cfg.announcementText : null);
      })
      .catch(() => {
        // Silently preserve default shipping rules if offline
      });

    return () => clearTimeout(timer);
  }, []);

  // Re-validate stored coupon once cart hydrates and whenever subtotal updates
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.product.price * i.quantity, 0), [items]);

  // Save to localStorage whenever items or coupon change
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('house_of_paramanno_cart', JSON.stringify(items));
      if (appliedCouponRule) {
        localStorage.setItem('house_of_paramanno_coupon', JSON.stringify(appliedCouponRule));
      } else {
        localStorage.removeItem('house_of_paramanno_coupon');
      }
    } catch (e) {
      console.warn('Could not write cart to localStorage', e);
    }
  }, [items, appliedCouponRule, isLoaded]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { product, quantity }];
    });
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((i) => i.product.id !== id));
  }, []);

  const updateQty = useCallback((id: number, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.product.id !== id));
    } else {
      setItems((prev) =>
        prev.map((i) => (i.product.id === id ? { ...i, quantity: qty } : i))
      );
    }
  }, []);

  const applyCoupon = useCallback(
    async (code: string): Promise<{ success: boolean; message: string }> => {
      const clean = code.trim().toUpperCase();
      if (!clean) {
        return { success: false, message: 'Please enter a coupon code.' };
      }
      try {
        const res = await fetch('/api/coupons/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: clean, subtotal }),
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.valid) {
          setAppliedCouponRule({
            code: data.code,
            discountType: data.discountType === 'flat' ? 'flat' : 'percent',
            discountValue: Number(data.discountValue) || 0,
            minOrderAmount: Number(data.minOrderAmount) || 0,
          });
          return {
            success: true,
            message: data.message || `Coupon ${data.code} applied!`,
          };
        }
        return {
          success: false,
          message: data?.error || 'Invalid or inactive coupon code.',
        };
      } catch {
        const fallback = FALLBACK_COUPONS[clean];
        if (fallback) {
          setAppliedCouponRule(fallback);
          return {
            success: true,
            message: `Coupon ${clean} applied! (${fallback.discountValue}% off)`,
          };
        }
        return { success: false, message: 'Unable to validate coupon right now.' };
      }
    },
    [subtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponRule(null);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCouponRule(null);
  }, []);

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const discount = useMemo(() => {
    if (!appliedCouponRule || subtotal <= 0) return 0;
    if (subtotal < (appliedCouponRule.minOrderAmount || 0)) return 0;
    if (appliedCouponRule.discountType === 'flat') {
      return Math.min(subtotal, Math.round(appliedCouponRule.discountValue));
    }
    const rate = Math.min(100, Math.max(0, appliedCouponRule.discountValue)) / 100;
    return Math.round(subtotal * rate);
  }, [appliedCouponRule, subtotal]);

  const totalPrice = Math.max(0, subtotal - discount);
  const isFreeShipping = freeShippingThreshold <= 0 || totalPrice >= freeShippingThreshold;
  const shippingFee = isFreeShipping ? 0 : flatShippingFee;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - totalPrice);
  const appliedCoupon = appliedCouponRule ? appliedCouponRule.code : null;

  const contextValue = useMemo(
    () => ({
      items,
      totalCount,
      subtotal,
      discount,
      totalPrice,
      appliedCoupon,
      freeShippingThreshold,
      flatShippingFee,
      shippingFee,
      amountNeededForFreeShipping,
      isFreeShipping,
      sandboxOrdersEnabled,
      announcementText,
      isOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQty,
      applyCoupon,
      removeCoupon,
      clearCart,
    }),
    [
      items,
      totalCount,
      subtotal,
      discount,
      totalPrice,
      appliedCoupon,
      freeShippingThreshold,
      flatShippingFee,
      shippingFee,
      amountNeededForFreeShipping,
      isFreeShipping,
      sandboxOrdersEnabled,
      announcementText,
      isOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQty,
      applyCoupon,
      removeCoupon,
      clearCart,
    ]
  );

  return <CartContext.Provider value={contextValue}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
