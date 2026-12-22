'use client';

import { useEffect, useState } from 'react';
import styles from './PricingPage.module.css';

let billingReady: Promise<boolean> | undefined;

export function Checkout({plan, pending}: {plan: 'single' | 'team' | 'team-annual'; pending: string}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    billingReady ??= fetch('/api/pay/status', {cache:'no-store'})
      .then(response => response.ok ? response.json() : null)
      .then(status => status?.keysBound === true && status.ready !== false && ['live','test'].includes(status.mode))
      .catch(() => false);
    void billingReady.then(setReady);
  }, []);
  const period = plan === 'team' ? styles.month : plan === 'team-annual' ? styles.year : '';
  return <a className={`${period} ${ready ? '' : styles.soon}`}
    href={ready ? `/api/pay/checkout?plan=${plan}` : undefined}
    data-shipsite-checkout="true" data-product={plan} aria-disabled={!ready}>
    {ready ? (plan === 'single' ? 'Get Single Card' : 'Get Team') : pending}
  </a>;
}
