'use client';
import { useEffect, useState } from 'react';
import styles from './PricingPage.module.css';

let availability: Promise<boolean> | undefined;
export function Checkout({ tier, label }: {tier: 'single' | 'team' | 'team-annual'; label: string}) {
  const [ready, setReady] = useState<boolean>();
  useEffect(() => {
    availability ??= fetch('/api/pay/status', {cache: 'no-store'})
      .then(async res => {
        if (!res.ok) return false;
        const status = await res.json();
        return status.keysBound === true && status.ready === true && ['test','live'].includes(status.mode);
      }).catch(() => false);
    void availability.then(setReady);
  }, []);
  const period = tier === 'single' ? undefined : tier === 'team' ? styles.month : styles.year;
  return <div className={[styles.checkout, period].filter(Boolean).join(" ")}>
    {ready === false ? <span className={styles.soon}>Payments unavailable</span> :
      <a href={`/api/pay/checkout?plan=${tier}`} data-shipsite-checkout="true" data-product={tier}
        aria-disabled={!ready} onClick={event => { if (!ready) event.preventDefault(); }}>{label}</a>}
  </div>;
}
