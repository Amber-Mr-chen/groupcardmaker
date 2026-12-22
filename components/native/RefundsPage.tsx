import type {NativeRouteProps} from "./registry";
import {Section} from "@/components/Layout";
import {SiteHeader,SiteFooter} from "@/components/site/SiteChrome";
import {CopyBody} from "./CopyBody";

export default function RefundsPage({content,config}:NativeRouteProps){
 return <><SiteHeader config={config}/><main id="main" className="cancellation-page"><p className="gNotice">Only free online cards are available. Paid plans and printing are coming soon.</p><header className="cancellation-intro"><div className="ss-lines"><h1>{content.h1}</h1><CopyBody text={content.heroText}/></div></header><div className="cancellation-steps ss-lines">{content.sections.map((section)=><Section key={section.id} id={section.id} title={section.title} className="cancellation-step"><CopyBody text={section.body}/></Section>)}</div></main><SiteFooter config={config}/></>;
}
