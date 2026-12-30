import Head from 'next/head';
import Link from 'next/link';

export default function Custom404() {
  return (
    <>
      <Head>
        <title>Page Not Found — The House of Paramanna</title>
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
          backgroundColor: '#FFFCE6',
          color: '#231B15',
          fontFamily: 'var(--font-body)',
        }}
      >
        <p
          style={{
            fontSize: '0.78rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: '#9A5618',
            marginBottom: '0.65rem',
          }}
        >
          404 · Not Found
        </p>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem, 4vw, 3rem)',
            fontWeight: 700,
            margin: '0 0 0.75rem',
          }}
        >
          This path isn&apos;t in the pantry.
        </h1>
        <p style={{ maxWidth: '460px', color: '#4E4133', marginBottom: '2rem', fontSize: '1rem' }}>
          The page you are looking for may have moved or no longer exists. Explore Paramanna&apos;s organic pantry or Renzen&apos;s tea and coffee atelier below.
        </p>
        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link
            href="/paramanna"
            style={{
              padding: '0.85rem 1.65rem',
              borderRadius: '6px',
              background: '#231B15',
              color: '#FFFCE6',
              fontWeight: 600,
              fontSize: '0.8rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            Explore Paramanna
          </Link>
          <Link
            href="/renzen"
            style={{
              padding: '0.85rem 1.65rem',
              borderRadius: '6px',
              border: '1px solid rgba(35, 27, 21, 0.28)',
              color: '#231B15',
              fontWeight: 600,
              fontSize: '0.8rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            Explore Renzen
          </Link>
        </div>
      </main>
    </>
  );
}
