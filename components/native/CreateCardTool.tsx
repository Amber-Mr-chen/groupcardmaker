"use client";
import {track} from "@/lib/shipsite-events";
import { useRef, useState } from "react";
import { ToolFrame, Field, Fields, PrimaryAction } from "@/components/Layout";
import {Paper,Covers,Voices} from '../custom-design/Paper';
export function CreateCardTool({s,title,intro}:{intro?:string,title:string,s:Record<string,string>}) {
 const [recipient,setRecipient]=useState("");const [size,setSize]=useState("6");const [cover,setCover]=useState("warm");const [prompt,setPrompt]=useState("");const [state,setState]=useState<"idle"|"working"|"success"|"error">("idle");const [error,setError]=useState("");const [result,setResult]=useState<{signingUrl:string;managementUrl:string}|null>(null);const [copied,setCopied]=useState(false);
 const pending=useRef(false);
 async function create(){if(pending.current||state==="working"||result)return;if(!recipient.trim()){document.getElementById("recipient")?.focus();setError(s.needRecipient);return;}if(!Number.isInteger(Number(size))||Number(size)<1||Number(size)>50){setError(s.invalidSize);setState("error");return;}pending.current=true;setState("working");setError("");try{const response=await fetch("/api/cards",{method:"POST",headers:{"Content-Type":"application/json","Idempotency-Key":crypto.randomUUID()},body:JSON.stringify({recipient,groupsize:Number(size),cover,prompt,funding:"free"})});const data=await response.json();if(!response.ok)throw new Error(data.error);setResult({signingUrl:new URL(data.signing_link,location.origin).href,managementUrl:new URL(data.management_link,location.origin).href});setState("success");}catch{pending.current=false;setError(s.createError);setState("error");}}
 const locked=state==='working'||!!result;
 return <><div className="workspace ss-full"><div>
 <h1>{title}</h1><div className="headline">One card.<em>Everyone’s wishes.</em></div>
 <p>{intro}</p>
 <div data-capability="create-card" data-operation="tool-spec" data-state={state} data-error={state==="error"?"create_failed":undefined}><ToolFrame id="tool" state={state}><div className="ss-tool-part">{!result&&<><Fields><Field label={s.recipient} htmlFor="recipient"><input id="recipient" onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing){e.preventDefault();if(!e.repeat)void create();}}} disabled={state==="working"||!!result} data-tool-input="recipient" value={recipient} onChange={e=>{setRecipient(e.target.value);if(error===s.needRecipient)setError("");setState("idle");}} maxLength={80} placeholder={s.recipientHint}/></Field><Field label={s.groupSize} htmlFor="field-groupSize"><input id="field-groupSize" disabled={state==="working"||!!result} data-tool-input="groupsize" type="number" min={1} max={50} value={size} onChange={e=>{setSize(e.target.value);if(error===s.invalidSize){setError("");setState("idle");}}}/></Field></Fields>
 {error&&<p role="alert">{error}</p>}
 <div className="pickCover"><Field label={s.cover} htmlFor="field-cover"><select id="field-cover" disabled={state==="working"||!!result} data-tool-input="cover" value={cover} onChange={e=>setCover(e.target.value)}><option value="warm">{s.warm}</option><option value="sage">{s.sage}</option><option value="navy">{s.navy}</option></select></Field><Covers value={cover} locked={locked} onPick={setCover}/></div>
 <div className="capacity" data-plan-match>{s.freeCapacity}{Number(size)>8&&Number(size)<=50?` — ${size} ${s.expected}. Only the first 8 can sign.`:''}</div>
 {!result&&<PrimaryAction data-tool-action="run" data-jtbd-action aria-disabled={state==="working"} onClick={()=>void create()}>{state==="working"?s.creating:s.create}</PrimaryAction>}
 {!locked&&!recipient&&<button type="button" className="try-card" data-shipsite-example onClick={()=>{setError("");setRecipient(s.exampleRecipient);setSize("6");setCover("sage");setState("idle")}}>{s.tryCard}</button>}
 {state==="working"&&<p role="status">{s.saving}</p>}
 </>}
 {result&&<div data-tool-output data-state="success" role="status"><h2>{s.ready}</h2><Field label={s.signingLink} htmlFor="field-signingLink"><input id="field-signingLink" readOnly value={result.signingUrl}/></Field><p>{s.shareWarning}</p><button className="ss-primary" onClick={async()=>{setError("");try{await navigator.clipboard.writeText(result.signingUrl);setCopied(true);track("export",{format:"signing_link"});}catch{setError(s.copyError);}}}>{copied?s.copied:s.copySigning}</button>{error&&<p role="alert">{error}</p>}<p><a href={result.managementUrl}>{s.openManagement}</a></p><p><strong>{s.managementWarning}</strong></p><a href="/contact/">Share feedback about making your card</a></div>}
 </div>{!result&&<details className="ss-tool-more"><summary>{s.more}</summary><div className="ss-tool-part"><Field label={s.prompt} htmlFor="field-prompt"><textarea id="field-prompt" disabled={state==="working"||!!result} data-tool-input="prompt" value={prompt} maxLength={500} onChange={e=>setPrompt(e.target.value)}/></Field></div></details>}</ToolFrame></div></div>
 <Paper name={recipient} cover={cover}/></div>
 <Voices/></>;
}
