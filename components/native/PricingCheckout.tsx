"use client";
import {useEffect,useState} from "react";
import type {UiStrings} from "@/lib/ui-strings";
export default function PricingCheckout({tier,label,s}:{tier:string;label:string;s:UiStrings}){
 const [ready,setReady]=useState(false);
 useEffect(()=>{let alive=true;fetch('/api/pay/status').then(r=>r.ok?r.json():null).then(v=>{if(alive)setReady(v?.keysBound===true)}).catch(()=>{});return()=>{alive=false}},[]);
 return ready?<a className="primary-link" href={`/api/pay/checkout?plan=${tier}`} data-shipsite-checkout data-product={tier} data-shipsite-cta data-shipsite-moment="page" data-shipsite-offer={tier}>{label}</a>:<p className="checkout-status" role="status">{s.checkoutUnavailable}</p>;
}
