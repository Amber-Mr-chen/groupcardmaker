import type {NativeRouteProps} from "./registry";
import {Section} from "@/components/Layout";
import {SiteHeader,SiteFooter} from "@/components/site/SiteChrome";
import {uiStringsFor} from "@/lib/ui-strings";
import {ContactForm} from "./ContactForm";
import {CopyBody} from "./CopyBody";
export default function ContactPage({content,config}:NativeRouteProps){const s=uiStringsFor(config.language);return <><SiteHeader config={config}/><main id="main" className="contact-page"><p className="gNotice">Only free online cards are available. Paid plans and printing are coming soon.</p><div className="ss-lines contact-intro"><h1>{content.h1}</h1><CopyBody text={content.heroText}/></div><div className="ss-lines support-layout"><ContactForm s={s}/><aside>{content.sections.map(section=><Section key={section.id} id={section.id} title={section.title}><CopyBody text={section.body}/>{section.items?.map((item,i)=><div className="support-topic" key={i}>{typeof item==='string'?<CopyBody text={item}/>:<><h3>{item.title}</h3><CopyBody text={item.body}/></>}</div>)}</Section>)}<a href="/">{s.create}</a></aside></div></main><SiteFooter config={config}/></>}
