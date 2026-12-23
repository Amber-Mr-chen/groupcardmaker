'use client';
import { useEffect, useState } from 'react';
import styles from './PricingPage.module.css';

export function PaidAction({ tier, label }: { tier: 'single' | 'team' | 'team-annual'; label: string }) {
  const [ready, setReady] = useState<boolean | null>(null);
  useEffect(() => {
    fetch('/api/pay/status', {cache:'no-store'}).then(r => r.ok ? r.json() : null)
      .then(status => setReady(status?.ready === true && status.keysBound === true && ['live','test'].includes(status.mode)))
      .catch(() => setReady(false));
  }, []);
  if (ready === false) return <span className={styles.soon}>Checkout unavailable</span>;
  return <a href={`/api/pay/checkout?plan=${tier}`} data-shipsite-checkout="true" data-product={tier}
    aria-disabled={!ready} onClick={event => { if (!ready) event.preventDefault(); }}>{label}</a>;
}
