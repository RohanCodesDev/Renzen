import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { MessageCircle, X, Send, CheckCircle2 } from 'lucide-react';
import styles from './ContactWidget.module.css';
import { useAuth } from '@/context/AuthContext';
import { useMessages } from '@/context/MessagesContext';

export default function ContactWidget() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { addQuery } = useMessages();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [pastHero, setPastHero] = useState(false);
  const [formData, setFormData] = useState<{ name: string | null; email: string | null; message: string }>({
    name: null,
    email: null,
    message: '',
  });
  const modalRef = useRef<HTMLDivElement>(null);

  const isHeroFoldRoute =
    router.pathname === '/' ||
    router.pathname.startsWith('/paramann') ||
    router.pathname === '/renzen';

  const resolvedName = formData.name ?? (isAuthenticated && user?.name ? user.name : '');
  const resolvedEmail = formData.email ?? (isAuthenticated && user?.email ? user.email : '');

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > 450);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!resolvedName.trim() || !resolvedEmail.trim() || !formData.message.trim()) {
      setErrorMsg('Please fill out your name, email, and message.');
      return;
    }

    setIsSubmitting(true);
    const ok = await addQuery({
      name: resolvedName.trim(),
      email: resolvedEmail.trim(),
      message: formData.message.trim(),
    });
    setIsSubmitting(false);

    if (!ok) {
      setErrorMsg('Could not send your message right now. Please try again.');
      return;
    }

    setIsSubmitted(true);
    setFormData((prev) => ({ ...prev, message: '' }));

    setTimeout(() => {
      setIsOpen(false);
      setTimeout(() => setIsSubmitted(false), 300);
    }, 2500);
  };

  if (router.pathname === '/' || router.pathname.startsWith('/admin')) {
    return null;
  }

  const isHidden = isHeroFoldRoute && !pastHero && !isOpen;

  return (
    <div
      className={`${styles.fabContainer} ${isHidden ? styles.fabContainerHidden : ''}`}
      ref={modalRef}
    >
      <div className={`${styles.modal} ${isOpen ? styles.modalOpen : ''}`}>
        <div className={styles.header}>
          <div className={styles.headerIcon}>
            <MessageCircle size={28} />
          </div>
          <div>
            <h3 className={styles.title}>
              {router.pathname.startsWith('/paramann') ? 'Paramanna Concierge' : 'Contact Renzen'}
            </h3>
            <p className={styles.subtitle}>We usually reply within a few hours.</p>
          </div>
        </div>

        {isSubmitted ? (
          <div className={styles.successState}>
            <div className={styles.successIcon}>
              <CheckCircle2 size={24} />
            </div>
            <h4 className={styles.successTitle}>Message Sent!</h4>
            <p className={styles.successDesc}>Thank you for reaching out. Our team will get back to you shortly.</p>
          </div>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
            {errorMsg && (
              <p style={{ color: '#B42318', fontSize: '0.8rem', margin: 0 }}>{errorMsg}</p>
            )}
            <div className={styles.inputGroup}>
              <label className={styles.label}>Name</label>
              <input
                required
                type="text"
                className={styles.input}
                placeholder="John Doe"
                value={resolvedName}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Email</label>
              <input
                required
                type="email"
                className={styles.input}
                placeholder="john@example.com"
                value={resolvedEmail}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Message</label>
              <textarea
                required
                className={styles.textarea}
                placeholder="How can we help you?"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </div>
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              <Send size={16} /> {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </div>

      <button
        className={styles.fabButton}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Contact Us"
      >
        {isOpen ? <X size={22} strokeWidth={1.75} /> : <MessageCircle size={22} strokeWidth={1.75} />}
      </button>
    </div>
  );
}
