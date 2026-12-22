import type {NativeRouteProps} from "./registry";
import {Section} from "@/components/Layout";
import {SiteHeader,SiteFooter} from "@/components/site/SiteChrome";
import {uiStringsFor} from "@/lib/ui-strings";
import {CopyBody} from "./CopyBody";

export default function RefundPage({content,config}:NativeRouteProps){
 const t=uiStringsFor(config.language);
 return <><SiteHeader config={config}/><main id="main" className="refund-page"><p className="gNotice">Only free online cards are available. Paid plans and printing are coming soon.</p><header className="policy-opening"><div className="ss-lines"><h1>{content.h1}</h1><CopyBody text={content.heroText}/></div></header><div className="policy-sections ss-lines">{content.sections.map((section)=><Section key={section.id} id={section.id} title={section.title} className="policy-section"><CopyBody text={section.body}/></Section>)}</div><p className="policy-action"><a className="ss-primary" href="/contact/">{t.contactSupport}</a></p></main><SiteFooter config={config}/></>;
}
