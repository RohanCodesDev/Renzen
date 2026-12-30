import { memo, useEffect, useState } from 'react';
import Image from 'next/image';
import { MirrorBackground } from '@/components';
import styles from '@/styles/Landing.module.css';

const LINE_1_FULL = 'Welcome to';
const LINE_2_FULL = 'The House Of';
const LINE_3_FULL = 'Paramanna';

/**
 * Isolated typing-curtain overlay so 35+ typing frames never re-render ParamannaHome below.
 */
function IntroCurtain() {
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [line3, setLine3] = useState('');
  const [step, setStep] = useState(0);
  const [isSlidUp, setIsSlidUp] = useState(false);
  const [isIntroRemoved, setIsIntroRemoved] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setStep(1), 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (step !== 1) return;
    if (line1.length < LINE_1_FULL.length) {
      const timeout = setTimeout(() => {
        setLine1(LINE_1_FULL.slice(0, line1.length + 1));
      }, 70);
      return () => clearTimeout(timeout);
    }
    const pause = setTimeout(() => setStep(2), 250);
    return () => clearTimeout(pause);
  }, [step, line1]);

  useEffect(() => {
    if (step !== 2) return;
    if (line2.length < LINE_2_FULL.length) {
      const timeout = setTimeout(() => {
        setLine2(LINE_2_FULL.slice(0, line2.length + 1));
      }, 70);
      return () => clearTimeout(timeout);
    }
    const pause = setTimeout(() => setStep(3), 200);
    return () => clearTimeout(pause);
  }, [step, line2]);

  useEffect(() => {
    if (step !== 3) return;
    if (line3.length < LINE_3_FULL.length) {
      const timeout = setTimeout(() => {
        setLine3(LINE_3_FULL.slice(0, line3.length + 1));
      }, 75);
      return () => clearTimeout(timeout);
    }
    const done = setTimeout(() => setStep(4), 0);
    return () => clearTimeout(done);
  }, [step, line3]);

  useEffect(() => {
    if (step !== 4) return;
    const pauseTimer = setTimeout(() => setIsSlidUp(true), 800);
    return () => clearTimeout(pauseTimer);
  }, [step]);

  useEffect(() => {
    if (!isSlidUp) return;
    const cleanupTimer = setTimeout(() => setIsIntroRemoved(true), 1450);
    return () => clearTimeout(cleanupTimer);
  }, [isSlidUp]);

  if (isIntroRemoved) return null;

  return (
    <div
      className={`${styles.landingContainer} ${isSlidUp ? styles.landingSlidUp : ''}`}
      aria-hidden={isSlidUp}
    >
      <MirrorBackground
        src="/landingbg.jpg"
        tileSize={320}
        opacity={0.18}
        mixBlendMode="multiply"
        mode="horizontal"
      />

      <div className={styles.centerContent}>
        <p className={styles.welcomeText}>
          <span>{line1}</span>
          {step === 1 && <span className={styles.cursorSmall} />}
        </p>

        <h1 className={styles.mainTitle}>
          <div className={styles.titleLineMedium}>
            <span>{line2}</span>
            {step === 2 && <span className={styles.cursorMedium} />}
          </div>
          <div className={styles.titleLineLarge}>
            <span>{line3}</span>
            {step >= 3 && <span className={styles.cursorLarge} />}
          </div>
        </h1>
      </div>

      <div className={styles.mandalaWrapper} aria-hidden="true">
        <Image
          src="/mandalasvg.svg"
          alt=""
          width={650}
          height={650}
          className={styles.mandalaImage}
          priority
        />
      </div>
    </div>
  );
}

export default memo(IntroCurtain);
