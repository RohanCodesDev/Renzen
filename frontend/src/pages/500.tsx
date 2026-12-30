import Head from 'next/head';
import Link from 'next/link';

export default function Custom500() {
  return (
    <>
      <Head>
        <title>Temporary Issue — The House of Paramanna</title>
      </Head>
      <main
        id="main-content"
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2.5rem 1.5rem',
          textAlign: 'center',
          backgroundColor: '#FAF7F2',
          color: '#1A130F',
          fontFamily: 'var(--font-body)',
        }}
      >
        <p
          style={{
            fontSize: '0.78rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: '#385E38',
            marginBottom: '0.65rem',
          }}
        >
          500 · Server Notice
        </p>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem, 4vw, 3rem)',
            fontWeight: 700,
            margin: '0 0 0.75rem',
          }}
        >
          A momentary steep in the kettle.
        </h1>
        <p style={{ maxWidth: '460px', color: '#4D4640', marginBottom: '2rem', fontSize: '1rem' }}>
          We encountered a brief server error while preparing this page. Please refresh or return home.
        </p>
        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '0.85rem 1.65rem',
              borderRadius: '6px',
              background: '#1D2E20',
              color: '#FAF7F2',
              fontWeight: 600,
              fontSize: '0.8rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Try Again
          </button>
          <Link
            href="/"
            style={{
              padding: '0.85rem 1.65rem',
              borderRadius: '6px',
              border: '1px solid rgba(26, 19, 15, 0.28)',
              color: '#1A130F',
              fontWeight: 600,
              fontSize: '0.8rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            Return Home
          </Link>
        </div>
      </main>
    </>
  );
}
