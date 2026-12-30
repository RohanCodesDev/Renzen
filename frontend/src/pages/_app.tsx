import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import dynamic from 'next/dynamic';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from '@/context/ToastContext';
import { CartProvider } from '@/context/CartContext';
import { ChecklistProvider } from '@/context/ChecklistContext';
import { BrandProvider } from '@/context/BrandContext';
import { MessagesProvider } from '@/context/MessagesContext';
import { AuthProvider } from '@/context/AuthContext';
import ToastContainer from '@/components/ui/Toast';
import { SessionProvider } from 'next-auth/react';

const AuthModal = dynamic(() => import('@/components/ui/AuthModal'), { ssr: false });
const CartDrawer = dynamic(() => import('@/components/ui/CartDrawer'), { ssr: false });
const ChecklistDrawer = dynamic(() => import('@/components/ui/ChecklistDrawer'), { ssr: false });
const ContactWidget = dynamic(() => import('@/components/ui/ContactWidget'), { ssr: false });

export default function App({ Component, pageProps: { session, ...pageProps } }: AppProps) {
  return (
    <SessionProvider session={session}>
      <BrandProvider>
        <MessagesProvider>
          <ToastProvider>
            <AuthProvider>
              <CartProvider>
                <ChecklistProvider>
                  <MotionConfig reducedMotion="user">
                    <Component {...pageProps} />
                    {/* Global UI overlays (lazy-loaded on client) */}
                    <ToastContainer />
                    <AuthModal />
                    <CartDrawer />
                    <ChecklistDrawer />
                    <ContactWidget />
                  </MotionConfig>
                </ChecklistProvider>
              </CartProvider>
            </AuthProvider>
          </ToastProvider>
        </MessagesProvider>
      </BrandProvider>
    </SessionProvider>
  );
}
