import Head from 'next/head';
import { ParamannaHome } from '@/components';
import IntroCurtain from '@/components/portal/IntroCurtain';

export default function LandingPage() {
  return (
    <>
      <Head>
        <title>The House Of Paramanna — Renzen &amp; Paramanna Organic Foods</title>
        <meta
          name="description"
          content="Welcome to The House Of Paramanna. Two distinct ateliers: Renzen Beverages and Paramanna Organic Foods."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* ── UNDERLYING PARAMANNA STOREFRONT ────────────────────── */}
      <ParamannaHome />

      {/* ── ISOLATED INTRO CURTAIN (Zero parent re-renders) ───── */}
      <IntroCurtain />
    </>
  );
}
