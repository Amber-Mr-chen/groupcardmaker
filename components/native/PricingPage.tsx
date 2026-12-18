import type {NativeRouteProps} from "./registry";
import {Section,Plans,PlanCard,Faq} from "@/components/Layout";
import {SiteHeader,SiteFooter} from "@/components/site/SiteChrome";
import {uiStringsFor} from "@/lib/ui-strings";
import {CopyBody} from "./CopyBody";

export default function PricingPage({content,config}:NativeRouteProps){
 const s=uiStringsFor(config.language);
 return <><SiteHeader config={config}/><main id="main" className="pricing-page"><div className="ss-lines pricing-opening"><h1>{content.h1}</h1><p><strong>Free now: 1 card with up to 8 signatures.</strong> Paid plans are coming soon.</p><a className="primary-link" href="/#tool">{content.ctas?.[0]?.label}</a><CopyBody text={content.heroText}/></div>{content.sections.map(section=><Section key={section.id} id={section.id} title={section.title} className={`pricing-${section.id}`}><CopyBody text={section.body}/>{section.id==='plans'?<><p className="checkout-status">{s.checkoutUnavailable}</p><Plans periods={{month:s.billingMonthly,year:s.billingYearly,label:s.billingPeriod}}>{section.items?.map((item,i)=>{
 if(typeof item==='string')return null;
 const match=item.body?.match(/^\*\*([^*]+)\*\*\.?\s*([\s\S]*)/);
 const tier=['free','single','team','team-annual'][i];
 return <PlanCard key={tier} name={item.title} price={match?.[1]||''} terms={i===3?s.annualTerms:undefined} billing={i===2?'month':i===3?'year':undefined} featured={i===0} action={i===0?undefined:<span className="checkout-status">{s.comingSoon}</span>}><CopyBody text={match?.[2]?.replace(/^· Save 17% · Billed \$224\.50 yearly\.\s*/,'')||item.body}/></PlanCard>;
 })}</Plans></>:null}{section.table?<div className="ss-scroll" tabIndex={0} role="region" aria-label={section.table.caption}><table><caption>{section.table.caption}</caption><thead><tr>{section.table.columns.map((column,i)=><th scope="col" key={i}>{column}</th>)}</tr></thead><tbody>{section.table.rows.map((row,i)=><tr key={i}>{row.cells.map((cell,j)=>j===0?<th scope="row" key={j}>{cell}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>:null}{section.id==='faq'&&content.faq?<Faq items={content.faq}/>:null}</Section>)}</main><SiteFooter config={config}/></>;
}
