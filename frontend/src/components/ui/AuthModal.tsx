import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_EDITORIAL } from '@/lib/motion';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import AuthFormCard from './AuthFormCard';
import styles from './AuthUI.module.css';

export default function AuthModal() {
  const { isAuthModalOpen, authMode, setAuthMode, closeAuthModal } = useAuth();
  const { brand } = useBrand();

  useEffect(() => {
    if (!isAuthModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAuthModal();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  const variant = brand === 'renzen' ? 'renzen' : 'paramanna';

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <motion.div
          className={styles.modalBackdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAuthModal();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={authMode === 'signup' ? 'Create Account' : 'Sign In'}
        >
          <motion.div
            className={styles.modalDialog}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
          >
            <AuthFormCard
              mode={authMode}
              onModeChange={setAuthMode}
              variant={variant}
              onSuccess={closeAuthModal}
              onClose={closeAuthModal}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
