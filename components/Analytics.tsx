"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import config from "../lib/site-config.json";
import { allowMeasurement, mayReport, pageView } from "../lib/shipsite-events";

const key = "gcm.analytics.v1";
let deniedInMemory = false;
function choice() {
  if (deniedInMemory) return "deny";
  try { return localStorage.getItem(key); } catch { return null; }
}
let clearing: Promise<void> | undefined;
function clearStats() {
  try { localStorage.removeItem('_cltk'); } catch {}
  try { sessionStorage.removeItem('_cltk'); } catch {}
  return clearing ??= fetch('/api/privacy/clear', {method:'POST', referrerPolicy:'no-referrer',keepalive:true})
    .then(() => {}, () => {}).finally(() => { clearing = undefined; });
}

export function PrivacyChoices() {
  const [current, setCurrent] = useState<string | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const refresh = () => setCurrent(choice());
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);
  function save(yes: boolean) {
    const value = yes ? "allow" : "deny";
    const withdraw = !yes && choice() === "allow";
    let persisted = false;
    try {
      localStorage.setItem(key, value);
      persisted = true;
      deniedInMemory = false;
      setError(false);
    } catch {
      setError(true);
      if (yes) return;
      deniedInMemory = true;
      try { localStorage.removeItem(key); } catch {}
    }
    setCurrent(value);
    window.dispatchEvent(new Event("gcm-choice"));
    if (!yes) void clearStats().then(() => { if (withdraw && persisted && choice() === "deny") location.reload(); });
  }
  return <details>
    <summary>Privacy choices</summary>
    <p>Optional analytics: {current === "allow" ? "allowed" : "off"}. Allow Google Analytics and Plausible to count home and pricing visits and successful card creation on the home page? Card tools stay available either way. Privacy signals take priority.</p>
    {process.env.NEXT_PUBLIC_BUILD_ENV !== "production" && <p>Preview only: no third-party analytics.</p>}
    <button type="button" onClick={() => save(true)}>Allow analytics</button>{" "}
    <button type="button" onClick={() => save(false)}>{current === "allow" ? "Withdraw consent" : "Reject analytics"}</button>
    {error && <p role="status">Browser storage unavailable. Check your site data settings.</p>}
  </details>;
}

// No vendor code runs in the document. Only these constants cross the bridge.
let lastPath = '';
let visit = '';
function report(created: boolean) {
  const {ga4, plausible} = config.analyticsTags;
  const path = location.pathname;
  if (path !== lastPath) { lastPath = path; visit = ''; }
  if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || location.protocol !== 'https:' ||
      location.host !== plausible.domain || choice() !== 'allow' || !mayReport()) {
    visit = '';
    return;
  }
  const home = path === '/';
  if (!home && (created || path !== '/pricing/')) return;
  if (!created && visit) return;
  const url = `https://${plausible.domain}${home ? '/' : '/pricing/'}`;
  const options: RequestInit = {method:'POST', credentials:'omit', referrerPolicy:'no-referrer',
    redirect:'error', keepalive:true, mode:'no-cors', cache:'no-store'};
  visit ||= crypto.randomUUID();
  const params = new URLSearchParams({v:'2', tid:ga4, cid:visit, dl:url, dt:home?'Home':'Pricing',
    en:created?'card_created':'page_view', npa:'1'});
  void fetch(`https://www.google-analytics.com/g/collect?${params}`, options).catch(() => {});
  void fetch(new URL('/api/event', plausible.src), {...options, body:JSON.stringify({
    domain:plausible.domain, url, name:created?'card_created':'pageview'
  })}).catch(() => {});
}

export function homeCreated() {
  try { report(true); } catch { /* Measurement cannot affect a successful creation. */ }
}

export default function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    function sync() {
      const agreed = choice() === "allow";
      allowMeasurement(agreed);
      if (mayReport() && !location.search && !location.hash && ["/", "/pricing/", "/about/", "/terms/", "/privacy/", "/cookies/", "/refund/", "/refunds/"].includes(location.pathname)) pageView();
      if (!agreed || !mayReport()) clearStats();
      report(false);
    }
    function changed(event: StorageEvent) {
      if (!event.key || event.key === key) sync();
    }
    sync();
    window.addEventListener("storage", changed);
    window.addEventListener("gcm-choice", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("gcm-choice", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [pathname]);
  return null;
}
