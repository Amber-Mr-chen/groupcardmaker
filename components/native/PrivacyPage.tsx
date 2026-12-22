import type {NativeRouteProps} from "./registry";
import {Section} from "@/components/Layout";
import {SiteHeader,SiteFooter} from "@/components/site/SiteChrome";
import {CopyBody} from "./CopyBody";

export default function PrivacyPage({content,config}:NativeRouteProps){
  return <><SiteHeader config={config}/><main id="main" className="legal-page privacy-page"><p className="gNotice">Only free online cards are available. Paid plans and printing are coming soon.</p><header className="legal-intro ss-lines"><h1>{content.h1}</h1><CopyBody text={content.heroText}/></header><div className="legal-sections ss-lines">{content.sections.map((section,index)=><Section key={section.id} id={section.id} title={section.title} className={index%2===0?"legal-section legal-section-tint":"legal-section"}><CopyBody text={section.body}/>{section.items?.map((item,i)=>typeof item==="string"?<CopyBody key={i} text={item}/>:<div className="legal-item" key={i}><h3>{item.title}</h3><CopyBody text={item.body}/></div>)}</Section>)}</div></main><SiteFooter config={config}/></>;
}
