const json=(body,status=200,headers={})=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','Referrer-Policy':'no-referrer',...headers}});
const fail=(error,status=400)=>json({error},status);
const token=()=>{const b=crypto.getRandomValues(new Uint8Array(32));return btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');};
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,'0')).join('');
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
export async function cardsApi(request,env){
 const url=new URL(request.url),path=url.pathname,db=env.DB;
 if(!path.startsWith('/api/cards')&&path!='/api/_site/contact')return null;
 if(!db)return fail('storage_unavailable',503);
 if(path==='/api/cards/feedback'){
  if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||request.headers.get('DNT')==='1'||request.headers.get('Sec-GPC')==='1')return fail('not_allowed',403);
  const data=await request.json().catch(()=>null);
  if(!['yes','no'].includes(data?.value)||Object.keys(data).length!==1)return fail('invalid_input');
  await db.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind('evt_'+crypto.randomUUID().replaceAll('-','').slice(0,16),'book_199_'+data.value,'/keepsake/','{}',new Date().toISOString(),'').run();
  return json({ok:true});
 }
 const methods={'/api/cards':['POST'],'/api/_site/contact':['POST'],'/api/cards/sign':['GET','POST'],'/api/cards/manage':['GET','POST'],'/api/cards/print':['GET'],'/api/cards/recipient':['GET'],'/api/cards/recipient/receipt':['POST']};
 if(!methods[path])return fail('not_found',404);
 if(!methods[path].includes(request.method))return fail('method_not_allowed',405);
 const cookie=request.headers.get('Cookie')||'';const existing=cookie.match(/(?:^|; )gcm_visitor=([\w-]+)/)?.[1];const visitor=existing||token();const visitorHash=await hash(visitor);const setCookie=`gcm_visitor=${visitor}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`;
 const respond=(b,s=200)=>json(b,s,{'Set-Cookie':setCookie});
 let body={};if(request.method==='POST'){const origin=request.headers.get('Origin');if(origin&&origin!==url.origin)return fail('invalid_origin',403);try{body=await request.json();}catch{return fail('invalid_input');}}
 const bearer=request.headers.get('Authorization')?.replace(/^Bearer /,'')||'';
 const link= bearer?await db.prepare('SELECT cards.*, card_links.role FROM card_links JOIN cards ON cards.id=card_links.card_id WHERE hash=? AND revoked_at IS NULL').bind(await hash(bearer)).first():null;
 const role=path.includes('/manage')||path.endsWith('/print')?'manage':path.includes('/recipient')?'recipient':'sign';
 if(path!='/api/cards'&&path!='/api/_site/contact'&&(!link||link.role!==role))return fail('invalid_link',404);
 const scope=path+':'+(link?.id||visitorHash);let key,requestHash;
 if(request.method==='POST'){
 key=request.headers.get('Idempotency-Key');if(!key||key.length>160)return fail('idempotency_key_required');requestHash=await hash(JSON.stringify(body));const prior=await db.prepare('SELECT * FROM idempotency WHERE scope=? AND key=? AND expires_at>?').bind(scope,key,Date.now()).first();if(prior){if(prior.request_hash!==requestHash)return fail('idempotency_conflict',409);return respond(JSON.parse(prior.response_json));}
 const window=Math.floor(Date.now()/3600000),bucket=path==='/api/cards/sign'?scope+':'+visitorHash:scope;const rate=await db.prepare('INSERT INTO rate_limits(bucket,window_start,count,expires_at) VALUES(?,?,1,?) ON CONFLICT(bucket,window_start) DO UPDATE SET count=count+1 RETURNING count').bind(bucket,window,Date.now()+86400000).first();if(rate.count>(path==='/api/cards'||path==='/api/_site/contact'?5:60))return fail('rate_limited',429);
 }
 const saved=async result=>{await db.prepare('INSERT OR REPLACE INTO idempotency VALUES(?,?,?,?,?)').bind(scope,key,requestHash,JSON.stringify(result),Date.now()+86400000).run();return respond(result);};
 if(path==='/api/_site/contact'){
 if(!text(body.email,254)||!/^\S+@\S+\.\S+$/.test(body.email)||!text(body.subject,160)||!text(body.message,5000))return fail('invalid_input');
 const {email,subject,message}=body;
 const name=typeof body.name==='string'?body.name.trim().slice(0,160):'';
 const id='msg_'+crypto.randomUUID().replaceAll('-','').slice(-16);
 await db.prepare('INSERT INTO shipsite_contact_messages(id,email,subject,message,path,payload,created_at) VALUES(?,?,?,?,?,?,?)')
   .bind(id,email,subject,message,'/contact/',JSON.stringify({name,email,subject,message}),new Date().toISOString()).run();
 return saved({ok:true});}
 if(path==='/api/cards'){
 if(request.method!=='POST')return fail('method_not_allowed',405);
 if(!text(body.recipient,80)||!['riviera','meadow','orbit13'].includes(body.cover)||body.funding!=='free'||typeof(body.prompt??'')!=='string'||(body.prompt||'').length>500)return fail('invalid_input');
 // A versioned free tier leaves the legacy one_active_free index and old records intact.
 const id=crypto.randomUUID(),sign=token(),manage=token();await db.batch([db.prepare("INSERT INTO cards(id,organizer_id,recipient,cover,prompt,tier,capacity) VALUES(?,?,?,?,?,'free_v2',NULL)").bind(id,visitorHash,body.recipient.trim(),body.cover,body.prompt||''),db.prepare('INSERT INTO card_links(hash,card_id,role) VALUES(?,?,?)').bind(await hash(sign),id,'sign'),db.prepare('INSERT INTO card_links(hash,card_id,role) VALUES(?,?,?)').bind(await hash(manage),id,'manage')]);
 return saved({id,signing_link:'/sign/#'+sign,management_link:'/manage/#'+manage,tier:'free'});}
 const messages=async()=> (await db.prepare('SELECT id,name,body AS message FROM messages WHERE card_id=? ORDER BY created_at,id').bind(link.id).all()).results;
 if(path==='/api/cards/sign'){
 if(request.method==='GET'){const count=await db.prepare('SELECT count(*) AS n FROM messages WHERE card_id=?').bind(link.id).first();return respond({recipient:link.recipient,prompt:link.prompt,status:link.status!=='open'?'closed':link.capacity!=null&&count.n>=link.capacity?'full':'open'});}
 if(!text(body.name,80)||!text(body.message,2000))return fail('invalid_input');if(link.status!=='open')return fail('card_closed',409);const id=crypto.randomUUID();try{const result=await db.prepare("INSERT INTO messages(id,card_id,contributor_hash,name,body) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM cards WHERE id=? AND status='open' AND (capacity IS NULL OR (SELECT count(*) FROM messages WHERE card_id=?)<capacity))").bind(id,link.id,visitorHash,body.name.trim(),body.message.trim(),link.id,link.id).run();if(!result.meta.changes)return fail('card_full',409);}catch(e){if(String(e).includes('UNIQUE'))return fail('already_signed',409);throw e;}return saved({id,name:body.name.trim(),message:body.message.trim(),saved:true});}
 if(path==='/api/cards/manage'){
 await db.prepare('INSERT OR REPLACE INTO card_visitors VALUES(?,?,?,?)').bind(link.id,visitorHash,'manage',Date.now()+2592000000).run();
 if(request.method==='GET'){
 const snapshot=link.status==='published'?await db.prepare('SELECT messages_json FROM snapshots WHERE card_id=?').bind(link.id).first():null;
 return respond({id:link.id,recipient:link.recipient,cover:link.cover,status:link.status,messages:snapshot?JSON.parse(snapshot.messages_json):await messages(),capacity:link.capacity,print_allowed:!!link.print_allowed,receipt_confirmed:!!link.receipt_at});}
 if(body.confirmed!==true)return fail('confirmation_required',409);const action=body.action;if(!['remove_message','close','publish','rotate_link','delete'].includes(action))return fail('invalid_input');if(link.status==='published'&&['remove_message','close','publish'].includes(action))return fail('card_published',409);
 if(action==='delete'){await db.batch([db.prepare('DELETE FROM idempotency WHERE scope LIKE ?').bind('%'+link.id+'%'),db.prepare('DELETE FROM cards WHERE id=?').bind(link.id)]);return respond({status:'deleted',link:null});}
 if(action==='remove_message'){await db.prepare('DELETE FROM messages WHERE id=? AND card_id=?').bind(body.message_id||'',link.id).run();return saved({status:link.status,link:null});}
 if(action==='close'){await db.prepare("UPDATE cards SET status='closed' WHERE id=? AND status!='published'").bind(link.id).run();return saved({status:'closed',link:null});}
 if(action==='publish'){const notes=await messages();if(!notes.length)return fail('no_messages',409);const credential=token();await db.batch([db.prepare('INSERT INTO snapshots(card_id,version,recipient,cover,messages_json) VALUES(?,?,?,?,?)').bind(link.id,token(),link.recipient,link.cover,JSON.stringify(notes)),db.prepare("UPDATE cards SET status='published' WHERE id=?").bind(link.id),db.prepare("INSERT INTO card_links(hash,card_id,role) VALUES(?,?,'recipient')").bind(await hash(credential),link.id)]);return saved({status:'published',link:'/card/#'+credential});}
 if(!['sign','manage','recipient'].includes(body.link_role))return fail('invalid_input');const credential=token();await db.batch([db.prepare('UPDATE card_links SET revoked_at=CURRENT_TIMESTAMP WHERE card_id=? AND role=?').bind(link.id,body.link_role),db.prepare('INSERT INTO card_links(hash,card_id,role) VALUES(?,?,?)').bind(await hash(credential),link.id,body.link_role)]);return saved({status:link.status,link:({sign:'/sign/',manage:'/manage/',recipient:'/card/'})[body.link_role]+'#'+credential});}
 if(path==='/api/cards/print'){if(!link.print_allowed)return fail('print_not_included',403);const snap=await db.prepare('SELECT * FROM snapshots WHERE card_id=?').bind(link.id).first();return respond({recipient:link.recipient,cover:link.cover,messages:snap?JSON.parse(snap.messages_json):await messages(),published:!!snap});}
 if(path==='/api/cards/recipient'){
 const snap=await db.prepare('SELECT * FROM snapshots WHERE card_id=?').bind(link.id).first();if(!snap)return fail('invalid_link',404);const display=token();await db.prepare('INSERT OR REPLACE INTO card_visitors VALUES(?,?,?,?)').bind(link.id,await hash(display+visitorHash),'display',Date.now()+600000).run();return respond({recipient:snap.recipient,cover:snap.cover,messages:JSON.parse(snap.messages_json),receipt_confirmed:!!link.receipt_at,display_token:display});}
 if(path==='/api/cards/recipient/receipt'){
 const manager=await db.prepare("SELECT 1 FROM card_visitors WHERE card_id=? AND visitor_hash=? AND role='manage' AND expires_at>?").bind(link.id,visitorHash,Date.now()).first();if(manager)return fail('organizer_cannot_confirm',409);const display=await db.prepare("SELECT 1 FROM card_visitors WHERE card_id=? AND visitor_hash=? AND role='display' AND expires_at>?").bind(link.id,await hash((request.headers.get('X-Display-Token')||'')+visitorHash),Date.now()).first();if(!display||body.confirmed!==true)return fail('display_required',409);await db.prepare('UPDATE cards SET receipt_at=COALESCE(receipt_at,CURRENT_TIMESTAMP) WHERE id=?').bind(link.id).run();return saved({receipt_confirmed:true});}
 return fail('not_found',404);
}
