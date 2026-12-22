"use client";

import { useEffect, useState } from "react";
import config from "../lib/site-config.json";
import { allowMeasurement, mayReport, pageView } from "../lib/shipsite-events";

const key = "gcm.analytics.v1";
function choice() {
  try { return localStorage.getItem(key); } catch { return null; }
}
function clearStats() {
  try {
    for (const pair of document.cookie.split(";")) {
      const name = pair.split("=")[0].trim();
      if (!/^(?:_ga(?:_.*)?|_gid|_gat(?:_.*)?|_clck|_clsk|_gcl_\w+)$/.test(name)) continue;
      for (const domain of ["", `; Domain=${location.hostname}`, "; Domain=groupcardmaker.online"]) {
        document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
      }
    }
  } catch { /* Cookies blocked */ }
}

export function PrivacyChoices() {
  const [current, setCurrent] = useState<string | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => setCurrent(choice()), []);
  function save(yes: boolean) {
    const value = yes ? "allow" : "deny";
    try { localStorage.setItem(key, value); } catch { setError(true); if (yes) return; }
    const withdraw = !yes && current === "allow";
    setCurrent(value);
    window.dispatchEvent(new Event("gcm-choice"));
    if (!yes) clearStats();
    if (withdraw) location.reload();
  }
  return <details>
    <summary>Privacy choices</summary>
    <p>Optional analytics: {current === "allow" ? "allowed" : "off"}. Allow Google Analytics and Plausible to count visits on public information pages? Card tools stay available either way. Privacy signals take priority.</p>
    {process.env.NEXT_PUBLIC_BUILD_ENV !== "production" && <p>Preview only: no third-party analytics.</p>}
    <button type="button" onClick={() => save(true)}>Allow analytics</button>{" "}
    <button type="button" onClick={() => save(false)}>{current === "allow" ? "Withdraw consent" : "Reject analytics"}</button>
    {error && <p role="status">Browser storage unavailable. Check your site data settings.</p>}
  </details>;
}

// Only a fixed public page label crosses into the opaque, script-only frame.
// No parent DOM, referrer, first-party cookie access or replay.
function publicCounter() {
  const {ga4, plausible} = config.analyticsTags;
  if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production" || location.origin !== `https://${plausible.domain}` ||
      location.search || location.hash || !/^\/(about|privacy|cookies|terms|refunds?)\/$/.test(location.pathname) ||
      document.querySelector('form,input,textarea,select,[contenteditable]')) return;
  const label = location.pathname;
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.title = "Optional analytics";
  frame.sandbox.add("allow-scripts");
  frame.referrerPolicy = "no-referrer";
  frame.srcdoc = `<meta name="referrer" content="no-referrer"><script>
    window.dataLayer=[];function gtag(){dataLayer.push(arguments)}
    gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    gtag('config','${ga4}',{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:'${label}',page_title:'Public information',page_referrer:''});
    gtag('event','page_view',{page_location:'${label}',page_referrer:''});
    window.plausible={q:[['pageview',{u:'${label}'}]]};
    </script><script async src="https://www.googletagmanager.com/gtag/js?id=${ga4}"></script><script async data-domain="${plausible.domain}" src="${plausible.src.replace('script.js','script.manual.js')}"></script>`;
  document.body.append(frame);
  return frame;
}

export default function Analytics() {
  useEffect(() => {
    let frame: HTMLIFrameElement | undefined;
    function stop() { frame?.remove(); frame = undefined; }
    function sync() {
      const agreed = choice() === "allow";
      allowMeasurement(agreed);
      if (mayReport() && !location.search && !location.hash && ["/", "/pricing/", "/about/", "/terms/", "/privacy/", "/cookies/", "/refund/", "/refunds/"].includes(location.pathname)) pageView();
      if (!agreed || !mayReport()) { stop(); clearStats(); return; }
      frame ??= publicCounter();
    }
    function changed(event: StorageEvent) {
      if (event.key && event.key !== key) return;
      const active = !!frame;
      sync();
      if (active && !frame) location.reload();
    }
    sync();
    window.addEventListener("storage", changed);
    window.addEventListener("gcm-choice", sync);
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", sync);
    window.addEventListener("hashchange", stop);
    return () => {
      stop();
      window.removeEventListener("storage", changed);
      window.removeEventListener("gcm-choice", sync);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("hashchange", stop);
    };
  }, []);
  return null;
}
