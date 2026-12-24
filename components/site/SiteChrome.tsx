"use client";
import {useEffect, useState} from "react";
import {usePathname} from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import { Header, Footer } from "@/components/Layout";
import {AccountArea} from '../AccountArea';
import { uiStringsFor } from "@/lib/ui-strings";
export function SiteHeader({config}:{config:SiteConfig;currentPath?:string}) {
 const currentPath=usePathname().replace(/\/$/, "")+"/";
 const s=uiStringsFor(config.language);
 const account=['/sign/','/manage/','/card/'].includes(currentPath)?null:<AccountArea labels={{upgrade:'View plans'}}/>;
 return <><a className="skip-link" href="#main">{s.skip}</a><Header actions={account} menuLabel={s.menu} brand={<a className="brand" href="/">{config.brandLogo&&<img src={config.brandLogo} alt="" width={32} height={32}/>}<strong>{config.brandName}</strong></a>} links={config.nav.map(link=><a key={link.href} href={link.href} aria-current={currentPath===link.href?"page":undefined}>{link.label}</a>)}/></>;
}
function FooterGroup({group, index}: {group: NonNullable<SiteConfig["footerGroups"]>[number]; index: number}) {
 const [expanded, setExpanded] = useState(false);
 const id = `footer-links-${index}`;
 return <div className="footer-group">
  <h2><span>{group.title}</span><button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>{group.title}<span aria-hidden="true">{expanded ? '−' : '+'}</span></button></h2>
  <div id={id} className="footer-links">{group.links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}</div>
 </div>;
}

import { PrivacyChoices } from "../Analytics";

export function SiteFooter({config}:{config:SiteConfig}) {
 const [year, setYear] = useState<number | null>(null);
 useEffect(() => { setYear(new Date().getFullYear()); }, []);
 return <Footer className="paper-footer" smallprint={<span>© {year} GroupCardMaker. All rights reserved.</span>}>
  <div className="footer-brand">
   <strong>GroupCardMaker</strong>
   <p>One card. Everyone’s wishes.</p>
   <a href="mailto:hello@groupcardmaker.online">hello@groupcardmaker.online</a>
   <PrivacyChoices />
  </div>
  {config.footerGroups?.map((group,index) => <FooterGroup key={group.title} group={group} index={index}/>)}
 </Footer>;
}
