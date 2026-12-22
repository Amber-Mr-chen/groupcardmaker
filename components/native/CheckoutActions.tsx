'use client';
import { useEffect, useState } from 'react';
import styles from './PricingPage.module.css';

export function CheckoutActions({team}: {team: boolean}) {
  const [ready, setReady] = useState<boolean | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/pay/status', {cache:'no-store', signal:controller.signal})
      .then(async response => response.ok ? response.json() : null)
      .then(status => setReady(status?.keysBound === true && status.ready !== false && ['test','live'].includes(status.mode)))
      .catch(() => { if (!controller.signal.aborted) setReady(false); });
    return () => controller.abort();
  }, []);
  if (ready === false) return <span className={styles.soon}>Checkout unavailable</span>;
  function checkout(id: string, label: string) {
    return <a data-shipsite-checkout="" data-product={id} href={`/api/pay/checkout?plan=${id}`}
      aria-disabled={!ready} onClick={event => { if (!ready) event.preventDefault(); }}>{label}</a>;
  }
  return team ? <><div className={styles.year}>{checkout('team-annual','Get Team yearly')}</div>
    <div className={styles.month}>{checkout('team','Get Team monthly')}</div></> : checkout('single','Get Single Card');
}
