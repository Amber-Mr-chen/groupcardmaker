import {useId} from 'react';

function Sprig(){
 return <g>
 <path d="M16 194Q15 47 90 35T245 16M22 131Q61 99 65 51M107 34Q123 53 177 52" stroke="#647651" strokeWidth="2" fill="none"/>
 {[[20,164,22],[26,111,-32],[45,75,14],[89,37,-65],[120,30,203],[149,48,147],[181,26,-27],[213,21,132],[24,143,53],[55,99,35]].map(([x,y,a])=><path key={x} transform={`translate(${x} ${y}) rotate(${a})`} d="M0 0Q-17 -17 0 -36Q12 -10 0 0" fill={x%2?'#70875e':'#9eac76'}/>)}
 {[[68,56,1,'#ec856c'],[33,116,.63,'#f6bc59'],[126,34,.56,'#d95942'],[175,50,.36,'#efa385'],[213,22,.29,'#e59438']].map(([x,y,r,c])=><g key={x} transform={`translate(${x} ${y}) scale(${r})`}>{Array.from({length:7},(_,i)=><path key={i} transform={`rotate(${i*51})`} d="M0 1C-22 -12 -14 -39 1 -32C19 -38 21 -9 0 1" fill={String(c)} opacity=".91"/>)}<circle r="10" fill="#88462f"/>{[0,72,144,216,288].map(a=><circle key={a} transform={`rotate(${a})`} cy="6" r="2" fill="#ffdf83"/>)}</g>)}
 </g>
}
function Stationery({cover,name}:{cover:string,name?:string}){
 const id=useId();
 return <span className={`stationery ${cover}`}><svg viewBox="0 0 400 500" aria-hidden="true" preserveAspectRatio="none"><defs><g id={id}><Sprig/></g></defs><use href={'#'+id}/><use href={'#'+id} transform="translate(400 500) rotate(180)"/><use href={'#'+id} transform="translate(400 0) scale(-.55 .55)"/><use href={'#'+id} transform="translate(0 500) scale(.55 -.55)"/></svg><svg className="cardHeart" aria-hidden="true" viewBox="176 130 51 50"><path d="M186 163Q174 138 193 138Q202 139 200 149Q216 127 222 143Q228 156 199 178Z" fill="#dc5844"/></svg>
 {name?<><b dir="auto" style={{fontSize:`${Math.min(14,77/Math.ceil(Math.sqrt(name.length*1.65)))}cqi`}}>For {name}</b><small>With love, from all of us</small></>:<b aria-hidden="true">♥</b>}</span>
}
const wishes=[['Mia','We’ll miss your morning stories!'],['Leo','Here’s to your next adventure!'],['Jo','Thanks for always making time for me.'],['Sam','Save us a seat at your new coffee spot!']];
function Note({i}:{i:number}){return <div className="memo">{wishes[i][1]}<br/>— {wishes[i][0]}</div>}
export function Paper({name,cover}:{name:string,cover:string}){return <figure className="paperScene" data-card-sample aria-label="Fictional example"><div className="envelope"/><Stationery name={name.trim()||'Maya'} cover={cover}/><Note i={0}/><Note i={1}/><figcaption>Sample card</figcaption></figure>}
export function Covers({value,onPick,locked}:{value:string,onPick:(c:string)=>void,locked:boolean}){return <div className="paperChoices">{['warm','sage','navy'].map(c=><button key={c} type="button" disabled={locked} aria-pressed={value===c} onClick={()=>onPick(c)}><Stationery cover={c}/>{c[0].toUpperCase()+c.slice(1)}</button>)}</div>}
export function Voices(){return <section className="voices"><h2>One card, so many voices.</h2><span>Example messages from a fictional farewell card</span><div>{wishes.slice(2).map(([name],i)=><Note key={name} i={i+2}/>)}</div><h2>How it works</h2><ol><li>Create a card for someone special.</li><li>Share the signing link with your group.</li><li>Publish the card and send the recipient link.</li></ol></section>}
