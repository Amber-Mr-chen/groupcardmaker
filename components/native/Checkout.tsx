'use client';
import {useState, useEffect, type ReactNode} from 'react';

let status: Promise<boolean> | undefined;
export function Checkout({plan, children}: {plan:string; children:ReactNode}) {
  const [ready, setReady] = useState<boolean | null>(null);
  useEffect(() => {
    status ??= fetch('/api/pay/status', {cache:'no-store'})
      .then(async response => {
        if (!response.ok) return false;
        const data = await response.json();
        return data.keysBound === true && data.ready === true && ['test','live'].includes(data.mode);
      }).catch(() => false);
    void status.then(setReady);
  }, []);
  return <a data-shipsite-checkout data-product={plan} aria-disabled={!ready}
    href={ready === false ? undefined : `/api/pay/checkout?plan=${plan}`}
    onClick={event => {if (!ready) event.preventDefault();}}>
    {ready === false ? 'Checkout unavailable' : children}
  </a>;
}
