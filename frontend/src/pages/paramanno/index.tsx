import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { ParamannaHome } from '@/components';

export default function ParamannoLegacyRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/paramanna');
  }, [router]);

  return (
    <>
      <Head>
        <title>Paramanna Organics — Pure, Small-Batch Indian Pantry</title>
        <link rel="canonical" href="/paramanna" />
        <meta
          name="description"
          content="Paramanna Organic Foods — Wood-churned A2 Gir cow ghee, raw forest honey, and cold-pressed oils sourced straight from Indian farms."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <ParamannaHome />
    </>
  );
}
