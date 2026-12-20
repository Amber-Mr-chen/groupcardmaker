"use client";
import {useEffect,useState} from 'react';
export function cardLink(value:unknown,role:'sign'|'manage'){
 if(typeof value!=='string')return null;
 const prefix=`${location.origin}/${role}/#`,url=value.startsWith('/')?location.origin+value:value;
 return url.startsWith(prefix)&&/^[A-Za-z0-9_-]{43}$/.test(url.slice(prefix.length))?url:null;
}
const key='remembered-card';
function read(){try{return cardLink(sessionStorage.getItem(key),'manage')}catch{return null}}
export function forget(url:string){if(read()===cardLink(url,'manage'))sessionStorage.removeItem(key)}
export function PrivateLink({url,open}:{url?:string;open?:(url:string)=>void}){
 const [saved,setSaved]=useState<string|null>(null),[failed,setFailed]=useState(false);
 useEffect(()=>{const refresh=()=>setSaved(read());refresh();window.addEventListener('pageshow',refresh);return ()=>window.removeEventListener('pageshow',refresh)},[]);
 function change(next?:string){try{
   if(next){const checked=cardLink(next,'manage');if(!checked)throw Error();sessionStorage.setItem(key,checked)}
   else if(saved)forget(saved);
   setSaved(read());setFailed(false);
 }catch{setFailed(true)}}
 return <div>{url?<><label><input type="checkbox" checked={saved===url} onChange={e=>change(e.target.checked?url:undefined)}/> Remember this card in this tab (private device only)</label>{saved&&saved!==url&&<p>This replaces the previous shortcut.</p>}</>:saved?<><button type="button" className="ss-secondary" onClick={()=>open?open(saved):location.assign(saved)}>Continue managing this card</button> <button type="button" className="ss-secondary" onClick={()=>change()}>Forget this card</button></>:<p>Already started? Search your browser history for /manage/ or paste the original private link on <a href="/manage/">Manage your card</a>. Cookies can’t restore access.</p>}
 {(url||saved)&&<p>Save your private link separately. You’ll need it after closing this tab.</p>}
 {failed&&<p role="alert">Couldn’t update tab storage. Keep your private link safe.</p>}</div>
}
