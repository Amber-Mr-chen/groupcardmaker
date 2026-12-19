'use client';
import { useEffect, useState } from 'react';
import styles from './PricingPage.module.css';

export function Checkout({team}: {team: boolean}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/pay/status', {cache:'no-store', signal:controller.signal})
      .then(r => r.ok ? r.json() : null)
      .then(status => setReady(status?.ready === true && status.keysBound && ['test','live'].includes(status.mode)))
      .catch(() => setReady(false));
    return () => controller.abort();
  }, []);
  const link = (id:string, label:string) => <a href={ready ? `/api/pay/checkout?plan=${id}` : undefined} data-shipsite-checkout="true" data-product={id} aria-disabled={!ready}>{ready ? label : 'Checkout coming soon'}</a>;
  return team ? <><div className={styles.month}>{link('team','Get Team monthly')}</div><div className={styles.year}>{link('team-annual','Get Team annually')}</div></> : link('single','Get Single Card');
}
