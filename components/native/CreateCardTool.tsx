"use client";
import {track} from "@/lib/shipsite-events";
import { useRef, useState } from "react";
import { ToolFrame, Field, Fields, PrimaryAction } from "@/components/Layout";
import {Paper,Covers,Voices} from '../custom-design/Paper';
// The Worker returns role-specific paths with 32-byte base64url fragments.
function cardLink(value: unknown, role: "sign" | "manage") {
 if (typeof value !== "string") return null;
 const prefix = `${location.origin}/${role}/#`;
 const url = value.startsWith("/") ? location.origin + value : value;
 return url.startsWith(prefix) && /^[A-Za-z0-9_-]{43}$/.test(url.slice(prefix.length)) ? url : null;
}

export function CreateCardTool({s,title,intro}:{intro?:string,title:string,s:Record<string,string>}) {
 const [recipient,setRecipient]=useState("");const [size,setSize]=useState("6");const [cover,setCover]=useState("warm");const [prompt,setPrompt]=useState("");const [state,setState]=useState<"idle"|"working"|"success"|"error">("idle");const [error,setError]=useState("");const [result,setResult]=useState<{signingUrl:string;managementUrl:string}|null>(null);const [copied,setCopied]=useState(false);
 const pending=useRef(false);
 const retry=useRef<{body:string;key:string}|null>(null);
 const [privateNotice,setPrivateNotice]=useState("");
 function fail(message:string){setError(message);setState("error");}
 const hasRecipient=recipient.trim().length>0;
 function focusRecipient(){document.getElementById("recipient")?.focus();}
 async function create(){
  if(pending.current||state==="working"||result)return;
  if(!hasRecipient)return focusRecipient();
  if(!Number.isInteger(Number(size))||Number(size)<1||Number(size)>50)return fail(s.invalidSize);
  pending.current=true;
  setState("working");setError("");
  try{
   const body=JSON.stringify({recipient,groupsize:Number(size),cover,prompt,funding:"free"});
   // Keep only this mounted form’s last request for an uncertain delivery.
   if(retry.current?.body!==body)retry.current={body,key:crypto.randomUUID()};
   const response=await fetch("/api/cards",{
    method:"POST",headers:{"Content-Type":"application/json","Idempotency-Key":retry.current.key},body
   });
   if(response.status===429)return fail(s.createRate);
   if(response.status===400||response.status===422)return fail(s.createInvalid);
   if(!response.ok&&response.status!==409)return fail(s.createError);
   const data=await response.json();
   if(response.status===409){
    retry.current=null;
    return fail(data?.error==="active_free_card_exists"?s.activeCard:s.createError);
   }
   const signingUrl=cardLink(data?.signing_link,"sign");
   const managementUrl=cardLink(data?.management_link,"manage");
   if(!signingUrl||!managementUrl||signingUrl.split("#")[1]===managementUrl.split("#")[1])return fail(s.createError);
   retry.current=null;
   setResult({signingUrl,managementUrl});setState("success");
  }catch(error){
   fail(error instanceof SyntaxError?s.createError:s.createNetwork);
  }finally{pending.current=false;}
 }
 async function copyManagement(){
  if(!result)return;
  setCopied(false);setError("");
  try{
   await navigator.clipboard.writeText(result.managementUrl);
   setPrivateNotice(s.privateCopied);
  }catch{setPrivateNotice(s.privateCopyError);}
 }
 const locked=state==='working'||!!result;
 return <><div className="workspace ss-full"><div>
 <h1>{title}</h1><div className="headline">One card.<em>Everyone’s wishes.</em></div>
 <p>{intro}</p>
 <div data-capability="create-card" data-operation="tool-spec" data-state={state} data-error={state==="error"?"create_failed":undefined}><ToolFrame id="tool" state={state}><div className="ss-tool-part">{!result&&<><Fields><Field label={s.recipient} htmlFor="recipient"><input id="recipient" onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing){e.preventDefault();if(!e.repeat)void create();}}} disabled={state==="working"||!!result} data-tool-input="recipient" value={recipient} onChange={e=>setRecipient(e.target.value)} maxLength={80} placeholder={s.recipientHint}/></Field><Field label={s.groupSize} htmlFor="field-groupSize"><input id="field-groupSize" disabled={state==="working"||!!result} data-tool-input="groupsize" type="number" min={1} max={50} value={size} onChange={e=>{setSize(e.target.value);if(error===s.invalidSize){setError("");setState("idle");}}}/></Field></Fields>
 {error&&<p role="alert">{error}{error===s.activeCard&&<> <a href="/manage/" target="_blank" rel="noopener noreferrer">{s.openManagement}</a>. {s.publishFirst}</>}</p>}
 <div className="pickCover"><Field label={s.cover} htmlFor="field-cover"><select id="field-cover" disabled={state==="working"||!!result} data-tool-input="cover" value={cover} onChange={e=>setCover(e.target.value)}><option value="warm">{s.warm}</option><option value="sage">{s.sage}</option><option value="navy">{s.navy}</option></select></Field><Covers value={cover} locked={locked} onPick={setCover}/></div>
 <div className="capacity" data-plan-match>{s.freeCapacity}{Number(size)>8&&Number(size)<=50?` — ${size} ${s.expected}. Only the first 8 can sign.`:''}</div>
 {hasRecipient ? <PrimaryAction data-tool-action="run" data-jtbd-action aria-disabled={state==="working"} onClick={()=>void create()}>{state==="working"?s.creating:s.create}</PrimaryAction>
 : <PrimaryAction onClick={focusRecipient}>{s.addRecipient}</PrimaryAction>}
 {!locked&&!hasRecipient&&<button type="button" className="try-card" data-shipsite-example onClick={()=>{setError("");setRecipient(s.exampleRecipient);setSize("6");setCover("sage");setState("idle")}}>{s.tryCard}</button>}
 {state==="working"&&<p role="status">{s.saving}</p>}
 </>}
 {result&&<div data-tool-output data-state="success" role="status"><h2>{s.ready}</h2><Field label={s.signingLink} htmlFor="field-signingLink"><input id="field-signingLink" readOnly value={result.signingUrl}/></Field><p>{s.shareWarning}</p><button className="ss-primary" onClick={async()=>{setPrivateNotice("");setError("");try{await navigator.clipboard.writeText(result.signingUrl);setCopied(true);track("export",{format:"signing_link"});}catch{setError(s.copyError);}}}>{copied?s.copied:s.copySigning}</button>{error&&<p role="alert">{error}</p>}
 <p><strong>{s.managementWarning}</strong></p>
 <p><a href={result.managementUrl}>{s.openManagement}</a></p>
 <button type="button" className="ss-secondary" onClick={copyManagement}>{s.copyPrivate}</button>
 {privateNotice&&<p>{privateNotice}</p>}
 <a href="/contact/">Share feedback about making your card</a></div>}
 </div>{!result&&<details className="ss-tool-more"><summary>{s.more}</summary><div className="ss-tool-part"><Field label={s.prompt} htmlFor="field-prompt"><textarea id="field-prompt" disabled={state==="working"||!!result} data-tool-input="prompt" value={prompt} maxLength={500} onChange={e=>setPrompt(e.target.value)}/></Field></div></details>}</ToolFrame></div></div>
 <Paper name={recipient} cover={cover}/></div>
 <Voices/></>;
}
