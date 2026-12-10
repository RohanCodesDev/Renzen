import styles from '@/styles/ParamannaHome.module.css';

const TRUST_ITEMS = [
  'FSSAI Certified',
  'India Organic',
  'Lab-Tested',
  'Farm Direct',
  'Small-Batch Craft',
  'Zero Preservatives',
];

export default function TrustStrip() {
  const repeatedGroup = [...TRUST_ITEMS, ...TRUST_ITEMS];

  return (
    <section className={styles.trustStrip} aria-label="Certifications">
      <div className={styles.trustMarqueeViewport}>
        <div className={styles.trustMarqueeTrack}>
          {[0, 1].map((dupIdx) => (
            <div key={dupIdx} className={styles.trustMarqueeGroup} aria-hidden={dupIdx === 1}>
              {repeatedGroup.map((item, itemIdx) => (
                <span key={`${dupIdx}-${itemIdx}-${item}`} className={styles.trustMarqueeItem}>
                  <span>{item}</span>
                  <span className={styles.trustDot} aria-hidden="true">
                    ·
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
