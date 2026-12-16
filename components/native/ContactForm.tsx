"use client";
import {useState} from "react";
import {Field} from "@/components/Layout";
export function ContactForm({s}:{s:Record<string,string>}){
 const [state,setState]=useState<"idle"|"working"|"success"|"error">("idle");
 const [reason,setReason]=useState("");
 return <form className="contact-form" data-shipsite-contact data-capability="contact" data-operation="send" data-state={state} data-error={reason||undefined} onSubmit={async e=>{
 e.preventDefault();if(state==="working")return;
 const form=e.currentTarget;const values=new FormData(form);setState("working");setReason("");
 try{const response=await fetch("/api/_site/contact",{method:"POST",headers:{"Content-Type":"application/json","Idempotency-Key":crypto.randomUUID()},body:JSON.stringify({email:values.get("email"),subject:values.get("subject"),message:values.get("message")})});const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.error||"store_failed");setState("success");form.reset();}
 catch(error){setReason(error instanceof Error?error.message:"store_failed");setState("error");}
 }}>
 <Field label={s.contactEmail} htmlFor="field-contactEmail"><input id="field-contactEmail" type="email" name="email" required maxLength={254} autoComplete="email"/></Field>
 <Field label={s.contactSubject} htmlFor="field-contactSubject"><input id="field-contactSubject" name="subject" required maxLength={160}/></Field>
 <Field label={s.contactMessage} htmlFor="field-contactMessage"><textarea id="field-contactMessage" name="message" required maxLength={5000} rows={6}/></Field>
 <button type="submit" aria-busy={state==="working"} aria-disabled={state==="working"}>{state==="working"?s.contactSending:s.contactSubmit}</button>
 <p data-shipsite-status role="status" aria-live="polite">{state==="success"?s.contactSaved:state==="error"?(reason==="rate_limited"?s.contactRate:s.contactFailed):""}</p>
 </form>;
}
