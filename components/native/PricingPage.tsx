"use client";
import { useEffect, useState } from 'react';
import type { NativeRouteProps } from './registry';
import { Section, Faq } from '@/components/Layout';
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import { uiStringsFor } from '@/lib/ui-strings';
import { CopyBody } from './CopyBody';
import styles from './PricingPage.module.css';

const illustrations = [
  <g key="letter" transform="rotate(-9 36 33)">
    <path fill="#f3b888" d="M8 25 35 7 63 25v28H8z"/>
    <rect x="15" y="12" width="41" height="34" rx="2" fill="#fffdf2"/>
    <path fill="#bd4634" stroke="none" d="M35 32Q21 22 29 19Q33 17 35 22Q39 15 43 20Q48 25 35 32"/>
    <path fill="#ffd1a1" d="M8 25 35 42 63 25v28H8Z"/>
    <path fill="none" d="m8 53 20-15m35 15L43 38"/>
  </g>,
  <g key="flower" transform="rotate(10 36 31)">
    <rect x="13" y="9" width="41" height="49" rx="3" fill="#e19978"/>
    <rect x="18" y="5" width="41" height="49" rx="3" fill="#fff0d9"/>
    <path stroke="#59684a" fill="none" d="M39 44Q35 34 39 22m-1 16q9-1 11-8-8 0-11 8m0-3Q29 34 28 28q8 0 10 7"/>
    <g fill="#c95037" stroke="none">
      {[0,60,120,180,240,300].map(angle => <ellipse key={angle} cx="39" cy="16" rx="3.7" ry="6" transform={`rotate(${angle} 39 22)`}/>)}
    </g>
    <circle fill="#ffce79" cx="39" cy="22" r="3.6"/>
  </g>,
  <g key="stack">
    <g transform="rotate(-16 32 43)"><rect x="9" y="11" width="34" height="41" rx="3" fill="#ed967a"/></g>
    <rect x="20" y="6" width="34" height="44" rx="3" fill="#f9c978"/>
    <g transform="rotate(13 45 34)">
      <rect x="29" y="13" width="34" height="42" rx="3" fill="#cfdbc1"/>
      <path d="m46 19 2 9 9 3-9 2-2 10-2-10-9-2 9-3z" fill="#fffce6"/>
      <path d="M37 48h18"/>
    </g>
  </g>
];

function Offers({ content, config }: NativeRouteProps) {
  const s = uiStringsFor(config.language);
  const items = content.sections.find(section => section.id === 'plans')?.items ?? [];
  const plans = items.map(item => {
    const body = typeof item === 'string' ? item : item.body ?? '';
    return {
      name: typeof item === 'string' ? '' : item.title,
      price: body.match(/\$[\d.]+/)?.[0],
      savings: body.match(/Save \d+%/)?.[0],
      billing: body.match(/Billed \$[\d.]+ yearly/)?.[0]
    };
  });
  const [free, single, monthly, annual] = plans;
  const [team, setTeam] = useState('team-annual');
  const [available, setAvailable] = useState<string[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/pay/status', {cache:'no-store', signal: controller.signal})
      .then(r => r.ok ? r.json() : null)
      .then(status => {
        if (status?.ready && status.keysBound && ['live','test'].includes(status.mode)) {
          setAvailable(Object.keys(status.products || {}).filter(id => status.products[id]));
        }
      }).catch(() => {});
    return () => controller.abort();
  }, []);
  function purchase(tier: string) {
    if (!available.includes(tier)) return <span className={styles.soon}>{s.comingSoon}</span>;
    return <a href={`/api/pay/checkout?plan=${tier}`} data-shipsite-checkout="" data-product={tier}>Get {tier === 'single' ? 'Single Card' : 'Team'}</a>;
  }
  const benefits = [
    ['1 active card', 'Up to 8 signatures', 'Share online'],
    ['1 card', 'Up to 50 signatures', 'Printable copy'],
    ['5 cards per month', '50 signatures per card', '5 printable cards per month']
  ];
  return <section id="plans" className={styles.offers}>
    <h1>{content.h1}</h1>
    <p className={styles.intro}>Start free with up to 8 signatures.</p>
    <div className={styles.grid}>
      {[free, single, annual].map((plan, i) => <article key={plan.name} className={styles.card}>
        <svg aria-hidden="true" className={styles.art} viewBox="0 0 72 64" stroke="#764130" strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round">{illustrations[i]}</svg>
        <h2>{plan.name}</h2>
        <div className={styles.price} aria-live={i === 2 ? 'polite' : undefined}>
          {i === 2 ? <><span className={styles.year}>{annual.price}</span><span className={styles.month}>{monthly.price}</span></> : plan.price}
          {i !== 0 && <small>per {i === 1 ? 'card' : 'month'}</small>}
        </div>
        {i === 2 ? <div className={styles.billing}>
          <div className={styles.year}>{annual.billing}</div>
          <div className={styles.options}>
            <div className={styles.switch} role="radiogroup" aria-label={`Team ${s.billingPeriod}`}>
              <label><input type="radio" name="team-period" value="month" onChange={() => setTeam("team")}/>Monthly</label>
              <label><input type="radio" name="team-period" value="year" onChange={() => setTeam("team-annual")} defaultChecked/>Yearly</label>
            </div>
            <strong>{annual.savings}</strong>
          </div>
        </div> : <p className={styles.detail}>{i === 0 ? 'For a quick group greeting. No sign-in required.' : 'For a larger group and a printed keepsake. Pay once.'}</p>}
        <ul>{benefits[i].map(text => <li key={text}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M2 8l4 4 8-9" stroke="#ad3828" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>{text}</li>)}</ul>
        {i === 0 ? <a href="/#tool">{content.ctas?.[0]?.label} <span aria-hidden="true">→</span></a> : purchase(i === 1 ? 'single' : team)}
      </article>)}
    </div>
    <p className={styles.tax}>Prices in USD. Any applicable tax will be shown at checkout.</p>
  </section>;
}

export default function PricingPage(props: NativeRouteProps) {
  const {content, config} = props;
  return <>
    <SiteHeader config={config}/>
    <main id="main" className="pricing-page">
      <Offers {...props}/>
      {content.sections.filter(section => section.id !== 'plans').map(section =>
        <Section key={section.id} id={section.id} title={section.title} className={`pricing-${section.id}`}>
          <CopyBody text={section.body}/>
          {section.table && <div className="ss-scroll" tabIndex={0} role="region" aria-label={section.table.caption}>
            <table>
              <caption>{section.table.caption}</caption>
              <thead><tr>{section.table.columns.map((column,i) => <th scope="col" key={i}>{column}</th>)}</tr></thead>
              <tbody>{section.table.rows.map((row,i) => <tr key={i}>{row.cells.map((cell,j) => j === 0 ? <th scope="row" key={j}>{cell}</th> : <td key={j}>{cell}</td>)}</tr>)}</tbody>
            </table>
          </div>}
          {section.id === 'faq' && content.faq && <Faq items={content.faq}/>}
        </Section>)}
    </main>
    <SiteFooter config={config}/>
  </>;
}
