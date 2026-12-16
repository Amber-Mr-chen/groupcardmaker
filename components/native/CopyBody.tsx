import { Fragment } from "react";
export function CopyBody({text}:{text?:string}){return <>{text?.split(/\n\s*\n/).map((paragraph,i)=><p key={i}>{paragraph.split(/(\[[^\]]+\]\([^)]+\))/).map((part,j)=>{const m=part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);return m?<a key={j} href={m[2]}>{m[1]}</a>:<Fragment key={j}>{part}</Fragment>})}</p>)}</>}
