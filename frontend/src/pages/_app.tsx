import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from '@/context/ToastContext';
import { CartProvider } from '@/context/CartContext';
import { ChecklistProvider } from '@/context/ChecklistContext';
import { BrandProvider } from '@/context/BrandContext';
import { MessagesProvider } from '@/context/MessagesContext';
import { SessionProvider } from 'next-auth/react';
import ToastContainer from '@/components/ui/Toast';
import CartDrawer from '@/components/ui/CartDrawer';
import ChecklistDrawer from '@/components/ui/ChecklistDrawer';
import ContactWidget from '@/components/ui/ContactWidget';

export default function App({ Component, pageProps: { session, ...pageProps } }: AppProps) {
  return (
    <SessionProvider session={session}>
      <BrandProvider>
        <MessagesProvider>
          <ToastProvider>
            <CartProvider>
              <ChecklistProvider>
                <MotionConfig reducedMotion="user">
                  <Component {...pageProps} />
                  {/* Global UI overlays */}
                  <ToastContainer />
                  <CartDrawer />
                  <ChecklistDrawer />
                  <ContactWidget />
                </MotionConfig>
              </ChecklistProvider>
            </CartProvider>
          </ToastProvider>
        </MessagesProvider>
      </BrandProvider>
    </SessionProvider>
  );
}
