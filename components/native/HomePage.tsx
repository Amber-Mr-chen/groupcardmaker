import type { NativeRouteProps } from "./registry";
import { Section, Faq } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import "../custom-design/paper.css";
import { CreateCardTool } from "./CreateCardTool";
import { CopyBody } from "./CopyBody";
export default function HomePage({content,config}:NativeRouteProps){
 const s=uiStringsFor(config.language);
 return <><SiteHeader config={config}/><main id="main" className="ac"><CreateCardTool intro={content.heroText} title={content.h1} s={s}/><div className="home-reading">{content.sections.map(section=><Section key={section.id} id={section.id==='tool'?'planning':section.id} title={section.title}><CopyBody text={section.body}/>{section.steps?.map((item,i)=><details className="copy-step" key={i}><summary>{item.title}</summary><CopyBody text={item.body}/></details>)}{section.items?.map((item,i)=>typeof item==='string'?<CopyBody key={i} text={item}/>:<details className="copy-step" key={i}><summary>{item.title}</summary><CopyBody text={item.body}/></details>)}</Section>)}</div>{content.faq?.length?<Section title={s.faqTitle}><Faq items={content.faq}/></Section>:null}<div className="closing-link ss-lines"><a href="#tool">{s.create}</a></div></main><SiteFooter config={config}/></>;
}
