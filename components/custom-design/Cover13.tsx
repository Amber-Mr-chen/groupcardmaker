import './cover13.css';
export const covers13=['riviera','meadow','orbit13'];
export const coverLabels=['Riviera','Meadow','Orbit'];
export function Cover13({cover,recipient}:{cover:string,recipient:string}){
 const i=covers13.indexOf(cover);if(i<0)return null;
 const name=recipient.trim()||'Sarah';
 return <div className={'book13 version'+i}><img width="768" height="1024" src={`/ac/studio-${i}.webp`} alt=""/><div><span>{['On to new shores,','We’ll miss you,','Keep shining,'][i]}</span><b style={{fontSize:Math.min(14,106/Array.from(name).length)+'cqw'}}><bdi>{name}</bdi></b><small>From all of us</small></div></div>
}
