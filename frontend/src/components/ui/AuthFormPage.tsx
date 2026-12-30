import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowLeft } from 'lucide-react';
import { useAuth, type AuthModalMode } from '@/context/AuthContext';
import AuthFormCard from './AuthFormCard';
import styles from './AuthUI.module.css';

interface AuthFormPageProps {
  initialMode: AuthModalMode;
}

export default function AuthFormPage({ initialMode }: AuthFormPageProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const [mode, setMode] = useState<AuthModalMode>(initialMode);

  const isRenzen = router.query.brand === 'renzen';
  const callbackUrl =
    typeof router.query.callbackUrl === 'string' && router.query.callbackUrl.startsWith('/')
      ? router.query.callbackUrl
      : '/account';

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        router.replace('/admin');
      } else {
        router.replace(callbackUrl);
      }
    }
  }, [isAuthenticated, user, callbackUrl, router]);

  return (
    <>
      <Head>
        <title>
          {mode === 'signup' ? 'Create Account' : 'Sign In'} — The House of Paramanna
        </title>
      </Head>

      <div className={`${styles.pageShell} ${isRenzen ? styles.pageShellRenzen : ''}`}>
        <header className={styles.pageTopBar}>
          <Link href={isRenzen ? '/renzen' : '/paramanna'} className={styles.backLink}>
            <ArrowLeft size={14} strokeWidth={1.7} />
            <span>{isRenzen ? 'Back to Renzen' : 'Back to Paramanna'}</span>
          </Link>

          <Link href="/" className={styles.brandWordmarkLink}>
            {isRenzen ? 'Renzen' : 'Paramanna'}
          </Link>
        </header>

        <main className={styles.authCenterMain}>
          <div style={{ width: '100%', maxWidth: '460px' }}>
            <AuthFormCard
              mode={mode}
              onModeChange={(nextMode) => {
                setMode(nextMode);
                const nextPath = nextMode === 'signup' ? '/signup' : '/signin';
                if (router.pathname !== nextPath) {
                  router.replace(
                    isRenzen ? `${nextPath}?brand=renzen` : nextPath,
                    undefined,
                    { shallow: true }
                  );
                }
              }}
              variant={isRenzen ? 'renzen' : 'paramanna'}
              onSuccess={() => {
                router.push(callbackUrl);
              }}
            />
          </div>
        </main>
      </div>
    </>
  );
}
