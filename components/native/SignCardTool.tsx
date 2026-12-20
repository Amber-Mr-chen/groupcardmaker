"use client";
import {useCardLink} from "./useCardLink";
import {cardLink} from "./PrivateLink";
import {useEffect,useState} from "react";
import {ToolFrame,Field,Fields,PrimaryAction} from "@/components/Layout";
export function SignCardTool({s}:{s:Record<string,string>}){
 const {link,setLink,direct}=useCardLink("sign");
 const [name,setName]=useState(""),[message,setMessage]=useState(""),[error,setError]=useState(""),[saved,setSaved]=useState(false),[busy,setBusy]=useState(false);
 const [check,setCheck]=useState<{url:string,status:string,recipient?:string,prompt?:string}>(),[retry,recheck]=useState(0);
 const current=check?.url===link?check:null, ready=current?.status==='open';
 const notices:Record<string,string>={full:"This card is full. Contact the organizer.",closed:"Signing is closed for this card.",invalid:"Invalid signing link. Ask the organizer for a new one.",failed:"We couldn’t check this card. Please try again.",already_signed:"You’ve already signed this card."};
 useEffect(()=>{
 setError("");setCheck(undefined);
 if(!link)return;
 const url=cardLink(link.trim(),'sign');
 if(!url){setCheck({url:link,status:'invalid'});return;}
 const controller=new AbortController();
 void (async()=>{try{
 const r=await fetch('/api/cards/sign',{cache:'no-store',signal:controller.signal,headers:{Authorization:`Bearer ${new URL(url).hash.slice(1)}`}});
 const j=await r.json();if(controller.signal.aborted)return;
 if(r.ok&&['open','closed','full'].includes(j.status)&&typeof j.recipient==='string')setCheck({url:link,status:j.status,recipient:j.recipient,prompt:j.prompt});
 else setCheck({url:link,status:r.status===404?'invalid':'failed'});
 }catch{if(!controller.signal.aborted)setCheck({url:link,status:'failed'})}})();
 return ()=>controller.abort();
 },[link,retry]);
 async function save(){if(busy||!ready)return;setError("");if(!name.trim()||!message.trim()||!link){setError(s.signRequired);return;}setBusy(true);try{const u=new URL(link,location.origin);const token=u.hash.slice(1);const r=await fetch('/api/cards/sign',{method:'POST',headers:{'content-type':'application/json',Authorization:`Bearer ${token}`,'Idempotency-Key':crypto.randomUUID()},body:JSON.stringify({name,message})});const j=await r.json();if(!r.ok){const status=({card_full:'full',card_closed:'closed',already_signed:'already_signed',invalid_link:'invalid'} as Record<string,string>)[j.error];if(status){setCheck({...current,url:link,status});return;}throw new Error();}setSaved(true);}catch{setError(s.signFailed);}finally{setBusy(false);}}
 return <div data-capability="sign-card" data-operation="tool-spec" data-error={error?"sign_failed":undefined} data-state={busy?'working':saved?'success':error?'error':'idle'}><ToolFrame id="tool" state={busy?'working':saved?'success':error?'error':'idle'}><div className="ss-tool-part">{saved?<div data-tool-output role="status"><h2>{s.signSaved}</h2><blockquote>{message}</blockquote><p>{name}</p><p>{s.signSavedHint}</p></div>:<>{link&&<div role="status">{current?.recipient&&<h2>For {current.recipient}</h2>}{current?.prompt&&<p>From the organizer: {current.prompt}</p>}{!ready&&<p>{current?notices[current.status]:"Checking card…"}</p>}{current?.status==='failed'&&<button className="ss-secondary" onClick={()=>recheck(n=>n+1)}>Check again</button>}</div>}<Fields>{(!direct||error||current?.status==='invalid')&&<Field label={s.signingLink} htmlFor="field-signingLink"><input id="field-signingLink" autoComplete="off" disabled={busy} data-tool-input="signinglink" value={link} placeholder={s.signLinkHint} onChange={e=>setLink(e.target.value)}/></Field>}<Field label={s.signName} htmlFor="field-signName"><input id="field-signName" disabled={busy} data-tool-input="name" value={name} maxLength={80} placeholder={s.signNameHint} onChange={e=>setName(e.target.value)}/></Field><Field label={s.signMessage} htmlFor="field-signMessage"><textarea id="field-signMessage" disabled={busy} data-tool-input="message" value={message} maxLength={2000} placeholder={s.signMessageHint} onChange={e=>setMessage(e.target.value)}/></Field></Fields>{error&&<p role="alert">{error}</p>}<PrimaryAction data-tool-action="run" data-jtbd-action aria-disabled={!ready||busy||!link||!name.trim()||!message.trim()} onClick={()=>void save()}>{busy?s.signSaving:s.signSave}</PrimaryAction></>}</div></ToolFrame></div>;
}
