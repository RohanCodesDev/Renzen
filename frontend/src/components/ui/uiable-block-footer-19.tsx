import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ArrowUpRight, Globe, Mail } from 'lucide-react';
import FadeInSection from './FadeInSection';
import styles from './Footer19.module.css';

export interface Footer19Link {
  name: string;
  href?: string;
  onClick?: () => void;
}

export interface Footer19Column {
  title: string;
  links: Footer19Link[];
}

export interface Footer19Props {
  variant?: 'paramanna' | 'renzen';
  brandMonogram: string;
  brandTitle: string;
  brandHref: string;
  description: string;
  columns: Footer19Column[];
  copyright: string;
  tagline?: string;
  emailHref?: string;
  mandalaSrc?: string;
}

export default function Footer19({
  variant = 'paramanna',
  brandMonogram,
  brandTitle,
  brandHref,
  description,
  columns,
  copyright,
  tagline = 'The House of Paramanna',
  emailHref = 'mailto:hello@paramanna.in',
  mandalaSrc,
}: Footer19Props) {
  const isRenzen = variant === 'renzen';
  const footerRef = useRef<HTMLElement>(null);
  const leftMandalaRef = useRef<HTMLDivElement>(null);
  const rightMandalaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mandalaSrc) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tweens: gsap.core.Tween[] = [];

    if (leftMandalaRef.current) {
      tweens.push(
        gsap.to(leftMandalaRef.current, {
          rotation: '+=360',
          duration: 40,
          ease: 'none',
          repeat: -1,
          paused: true,
          transformOrigin: '50% 50%',
        })
      );
    }

    if (rightMandalaRef.current) {
      tweens.push(
        gsap.to(rightMandalaRef.current, {
          rotation: '-=360',
          duration: 40,
          ease: 'none',
          repeat: -1,
          paused: true,
          transformOrigin: '50% 50%',
        })
      );
    }

    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      tweens.forEach((t) => t.play());
      return () => tweens.forEach((t) => t.kill());
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        tweens.forEach((tween) => (visible ? tween.play() : tween.pause()));
      },
      { rootMargin: '220px 0px' }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      tweens.forEach((tween) => tween.kill());
    };
  }, [mandalaSrc]);

  return (
    <footer ref={footerRef} className={`${styles.footer} ${isRenzen ? styles.footerRenzen : ''}`}>
      <div className={styles.waveDivider} aria-hidden="true">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className={styles.waveSvg}
        >
          <path
            d="M0,0 L1440,0 L1440,34 C1180,72 920,6 700,38 C460,72 220,12 0,44 Z"
            className={styles.wavePath}
          />
        </svg>
      </div>
      <div className={styles.topGlow} aria-hidden="true" />

      {mandalaSrc && (
        <>
          <div className={styles.mandalaLeftWrap} aria-hidden="true">
            <div ref={leftMandalaRef} className={styles.mandalaSpinLayer}>
              <Image
                src={mandalaSrc}
                alt=""
                width={810}
                height={810}
                loading="lazy"
                className={styles.mandalaImg}
              />
            </div>
          </div>

          <div className={styles.mandalaRightWrap} aria-hidden="true">
            <div ref={rightMandalaRef} className={styles.mandalaSpinLayer}>
              <Image
                src={mandalaSrc}
                alt=""
                width={810}
                height={810}
                loading="lazy"
                className={styles.mandalaImg}
              />
            </div>
          </div>
        </>
      )}

      <FadeInSection className={styles.container}>
        <div className={styles.mainGrid}>
          <div className={styles.brandCol}>
            <Link href={brandHref} className={styles.brandLockup}>
              <span className={styles.monogramBox} aria-hidden="true">
                {brandMonogram}
              </span>
              <span className={styles.brandName}>{brandTitle}</span>
            </Link>

            <p className={styles.brandDesc}>{description}</p>

            <div className={styles.socialRow}>
              <a
                href={emailHref}
                aria-label={`Email ${brandTitle}`}
                className={styles.socialBtn}
              >
                <Mail size={15} strokeWidth={1.7} />
              </a>
              <Link
                href={brandHref}
                aria-label={`${brandTitle} storefront`}
                className={styles.socialBtn}
              >
                <ArrowUpRight size={15} strokeWidth={1.7} />
              </Link>
              <Link
                href="/"
                aria-label="The House of Paramanna portal"
                className={styles.socialBtn}
              >
                <Globe size={15} strokeWidth={1.7} />
              </Link>
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title} className={styles.linkCol}>
              <h4 className={styles.colTitle}>{col.title}</h4>
              <ul className={styles.linkList}>
                {col.links.map((link) => (
                  <li key={link.name}>
                    {link.onClick && !link.href ? (
                      <button
                        type="button"
                        onClick={link.onClick}
                        className={styles.linkAnchorBtn}
                      >
                        {link.name}
                      </button>
                    ) : link.href && link.href.startsWith('#') ? (
                      <a
                        href={link.href}
                        onClick={link.onClick}
                        className={styles.linkAnchor}
                      >
                        {link.name}
                      </a>
                    ) : (
                      <Link
                        href={link.href || brandHref}
                        onClick={link.onClick}
                        className={styles.linkAnchor}
                      >
                        {link.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={styles.bottomBar}>
          <p className={styles.copyright}>{copyright}</p>
          <p className={styles.tagline}>{tagline}</p>
        </div>
      </FadeInSection>
    </footer>
  );
}
