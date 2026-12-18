import {useEffect, useRef, useState} from 'react';

// Only the current route's generated 32-byte base64url fragment is a shortcut.
export function useCardLink(route: 'sign'|'manage'|'card', load?: (url:string)=>void) {
 const [link,setLink]=useState('');
 const [direct,setDirect]=useState(false);
 const initialized=useRef(false);
 useEffect(()=>{
   if(initialized.current) return;
   initialized.current=true;
   if(location.pathname!==`/${route}/` || !/^#[A-Za-z0-9_-]{43}$/.test(location.hash)) return;
   setLink(location.href);
   setDirect(true);
   load?.(location.href);
 },[route,load]);
 return {link,setLink,direct};
}
