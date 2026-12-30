import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useMessages } from '@/context/MessagesContext';
import { useToast } from '@/context/ToastContext';
import styles from './Footer.module.css';

interface FooterProps {
  variant?: 'green' | 'brown';
}

export default function Footer({ variant = 'green' }: FooterProps) {
  const { addQuery } = useMessages();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setIsSubscribing(true);
    const ok = await addQuery({
      name: 'Newsletter Subscriber',
      email: trimmed,
      message: 'Newsletter subscription from footer',
    });
    setIsSubscribing(false);
    if (ok) {
      setEmail('');
      showToast('Subscribed! Welcome to The House of Paramanna.');
    } else {
      showToast('Please enter a valid email address and try again.');
    }
  };

  return (
    <footer className={styles.footer} data-variant={variant}>
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Brand Info */}
          <div className={styles.brandCol}>
            <h2 className={styles.logo}>Renzen</h2>
            <p className={styles.description}>
              Elevating the art of tea. From the misty hills of Darjeeling to the vibrant matcha fields of Uji, we bring the world&apos;s finest leaves directly to your cup.
            </p>
          </div>

          {/* Links */}
          <div className={styles.linksCol}>
            <h3 className={styles.heading}>Shop</h3>
            <ul className={styles.list}>
              <li><Link href="/renzen#tea-palette">Tea Collection</Link></li>
              <li><Link href="/renzen#tea-palette">Ceremonial Matcha</Link></li>
              <li><Link href="/renzen#coffee-collection">Artisan Coffee</Link></li>
              <li><Link href="/paramanna">Paramanna Pantry</Link></li>
            </ul>
          </div>

          <div className={styles.linksCol}>
            <h3 className={styles.heading}>About</h3>
            <ul className={styles.list}>
              <li><Link href="/renzen">Renzen Atelier</Link></li>
              <li><Link href="/paramanna#provisions">Sourcing Practices</Link></li>
              <li><Link href="/paramanna">The House</Link></li>
              <li><Link href="/">Portal</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className={styles.newsletterCol}>
            <h3 className={styles.heading}>Join the Club</h3>
            <p className={styles.subtext}>Subscribe for early access to rare flushes and new harvests.</p>
            <form className={styles.form} onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                placeholder="Your email address"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                type="submit"
                className={styles.submitBtn}
                aria-label="Subscribe"
                disabled={isSubscribing}
              >
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>© {new Date().getFullYear()} Renzen Beverages · The House of Paramanna.</p>
          <div className={styles.legal}>
            <Link href="/paramanna#provisions">Purity Standards</Link>
            <Link href="/renzen">Renzen Atelier</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
