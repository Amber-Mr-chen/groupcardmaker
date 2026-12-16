import type { SiteConfig } from "@/lib/site-config";
import { Header, Footer } from "@/components/Layout";
import { AccountArea } from "@/components/AccountArea";
import { uiStringsFor } from "@/lib/ui-strings";
export function SiteHeader({config,currentPath="/"}:{config:SiteConfig;currentPath?:string}) {
 const s=uiStringsFor(config.language);
 return <><a className="skip-link" href="#main">{s.skip}</a><Header menuLabel={s.menu} brand={<a className="brand" href="/">{config.brandLogo&&<img src={config.brandLogo} alt="" width={32} height={32}/>}<strong>{config.brandName}</strong></a>} links={config.nav.map(link=><a key={link.href} href={link.href} aria-current={currentPath===link.href?"page":undefined}>{link.label}</a>)} actions={<AccountArea/>}/></>;
}
export function SiteFooter({config}:{config:SiteConfig}) {return <Footer smallprint={<>{config.footerNote}</>}>{config.footerGroups?.map(group=><div key={group.title}><h2>{group.title}</h2>{group.links.map(link=><a key={link.href} href={link.href}>{link.label}</a>)}</div>)}</Footer>;}
