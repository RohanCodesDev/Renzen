import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, X } from 'lucide-react';
import type { AuthModalMode } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import styles from './AuthUI.module.css';

interface AuthFormCardProps {
  mode: AuthModalMode;
  onModeChange: (mode: AuthModalMode) => void;
  variant?: 'paramanna' | 'renzen';
  onSuccess?: () => void;
  onClose?: () => void;
}

export default function AuthFormCard({
  mode,
  onModeChange,
  variant = 'paramanna',
  onSuccess,
  onClose,
}: AuthFormCardProps) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isSignUp = mode === 'signup';
  const isRenzen = variant === 'renzen';

  const switchMode = (nextMode: AuthModalMode) => {
    setError('');
    onModeChange(nextMode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isSignUp) {
        const regRes = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
            address: address.trim(),
          }),
        });

        const regData = (await regRes.json()) as { error?: string };
        if (!regRes.ok) {
          setError(regData.error || 'Could not create your account. Please try again.');
          setSubmitting(false);
          return;
        }
      }

      const signInRes = await signIn('credentials', {
        redirect: false,
        email: email.trim(),
        password,
      });

      if (signInRes?.error) {
        setError(
          isSignUp
            ? 'Account created, but automatic sign-in failed. Please sign in manually.'
            : 'Invalid email or password.'
        );
        setSubmitting(false);
        return;
      }

      showToast(
        isSignUp ? 'Welcome to The House of Paramanna' : 'Signed in successfully',
        <CheckCircle2 size={15} color={isRenzen ? '#385E38' : '#9A5618'} />
      );

      onSuccess?.();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`${styles.authCard} ${isRenzen ? styles.authCardRenzen : ''}`}>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className={styles.modalCloseBtn}
          aria-label="Close authentication modal"
        >
          <X size={15} strokeWidth={1.8} />
        </button>
      )}

      <div className={styles.cardHeader}>
        <span className={styles.houseTag}>
          {isRenzen ? 'Renzen Atelier' : 'The House of Paramanna'}
        </span>
        <h2 className={styles.cardTitle}>
          {isSignUp ? 'Create Account' : 'Welcome Back'}
        </h2>
        <p className={styles.cardSubtitle}>
          {isSignUp
            ? 'Save your delivery details, track orders, and check out seamlessly.'
            : 'Sign in to access your saved details and order history.'}
        </p>
      </div>

      <div className={styles.tabSwitcher} role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          role="tab"
          aria-selected={!isSignUp}
          onClick={() => switchMode('signin')}
          className={`${styles.tabBtn} ${!isSignUp ? styles.tabBtnActive : ''}`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isSignUp}
          onClick={() => switchMode('signup')}
          className={`${styles.tabBtn} ${isSignUp ? styles.tabBtnActive : ''}`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        {error && (
          <div className={styles.errorBanner} role="alert">
            {error}
          </div>
        )}

        {isSignUp && (
          <div className={styles.fieldGroup}>
            <label htmlFor="auth-name" className={styles.fieldLabel}>
              Full Name
            </label>
            <input
              id="auth-name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              placeholder="Aarav Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.textInput}
            />
          </div>
        )}

        <div className={styles.fieldGroup}>
          <label htmlFor="auth-email" className={styles.fieldLabel}>
            Email Address
          </label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={styles.textInput}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="auth-password" className={styles.fieldLabel}>
            Password
          </label>
          <div className={styles.inputWrap}>
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={isSignUp ? 6 : 1}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              placeholder={isSignUp ? 'At least 6 characters' : 'Enter your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${styles.textInput} ${styles.passwordInput}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className={styles.eyeBtn}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {isSignUp && (
          <>
            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="auth-phone" className={styles.fieldLabel}>
                  Phone
                </label>
                <span className={styles.optionalHint}>Optional</span>
              </div>
              <input
                id="auth-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.textInput}
              />
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="auth-address" className={styles.fieldLabel}>
                  Delivery Address
                </label>
                <span className={styles.optionalHint}>Optional</span>
              </div>
              <input
                id="auth-address"
                type="text"
                autoComplete="street-address"
                placeholder="Flat, Street, City & Pincode"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={styles.textInput}
              />
            </div>
          </>
        )}

        <button type="submit" disabled={submitting} className={styles.submitBtn}>
          <span>
            {submitting
              ? isSignUp
                ? 'Creating Account...'
                : 'Signing In...'
              : isSignUp
                ? 'Create Account'
                : 'Sign In'}
          </span>
          <ArrowRight size={15} strokeWidth={1.7} />
        </button>
      </form>

      <p className={styles.cardFooterNote}>
        {isSignUp ? (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={styles.switchLinkBtn}
            >
              Sign in
            </button>
          </>
        ) : (
          <>
            New to The House of Paramanna?{' '}
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={styles.switchLinkBtn}
            >
              Create account
            </button>
          </>
        )}
      </p>
    </div>
  );
}
