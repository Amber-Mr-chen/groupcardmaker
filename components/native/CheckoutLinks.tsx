'use client';
import {useEffect, useState} from 'react';
import styles from './PricingPage.module.css';

export function CheckoutLinks({team}: {team:boolean}) {
  const [ready,setReady] = useState<boolean|null>(null);
  useEffect(() => {
    fetch('/api/pay/status',{cache:'no-store'})
      .then(r => r.ok ? r.json() : null)
      .then(s => setReady(Boolean(s?.keysBound && s.ready !== false && ['test','live'].includes(s.mode))))
      .catch(() => setReady(false));
  },[]);
  const link = (id:string,label:string,className?:string) =>
    <a className={className} href={ready === false ? undefined : `/api/pay/checkout?plan=${id}`}
      data-shipsite-checkout="" data-product={id} aria-disabled={!ready}
      onClick={e => {if (!ready) e.preventDefault();}}>
      {ready === false ? 'Checkout unavailable' : label}
    </a>;
  return team ? <>{link('team','Get Team monthly',styles.month)}{link('team-annual','Get Team yearly',styles.year)}</> : link('single','Get Single Card');
}
