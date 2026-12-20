'use client';
import { useEffect, useState } from 'react';
import styles from './PricingPage.module.css';

export function CheckoutActions({ team }: { team: boolean }) {
  const [ready, setReady] = useState<boolean | null>(null);
  useEffect(() => {
    fetch('/api/pay/status', { cache: 'no-store' })
      .then(async response => {
        const status = await response.json();
        setReady(response.ok && status.keysBound === true && status.ready !== false && ['test', 'live'].includes(status.mode));
      }).catch(() => setReady(false));
  }, []);
  function action(id: string, label: string) {
    if (ready === false) return <span className={styles.soon}>Checkout unavailable</span>;
    return <a href={`/api/pay/checkout?plan=${id}`} data-shipsite-checkout="" data-product={id}
      aria-disabled={!ready} onClick={event => { if (!ready) event.preventDefault(); }}>{label}</a>;
  }
  return <div className={styles.actions}>{team ? <>
    <div className={styles.month}>{action('team', 'Get Team monthly')}</div>
    <div className={styles.year}>{action('team-annual', 'Get Team yearly')}</div>
  </> : action('single', 'Get Single Card')}</div>;
}
