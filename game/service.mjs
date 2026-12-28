import {room,apply,view} from './engine.mjs'
export async function service(db,a){
 const now=Date.now(),ttl=86400000,alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789'
 if(!a||typeof a.key!=='string'||!/^[a-f0-9]{40}$/.test(a.key))throw Error('Missing private seat key.')
 let code=String(a.code||''),key=a.key
 for(let n=0;n<10;n++){
  let g,rev,changed=false
  if(a.type==='create'){
   code=Array.from(crypto.getRandomValues(new Uint8Array(7)),b=>alphabet[b%alphabet.length]).join('')
   g=room(code,key,a.j);if(a.solo)apply(g,key,{type:'start',mode:a.mode})
  }else{
   if(!/^[A-Z0-9]{7}$/.test(code))throw Error('Use the seven-character room code.')
   const r=await db.prepare('SELECT * FROM suppers WHERE code = ? AND expires > ?').bind(code,now).first()
   if(!r)throw Error('Room expired or not found.')
   rev=r.rev;g=JSON.parse(r.data)
   if(a.idem&&g.receipts?.includes(a.idem+key))return view(g,key)
   const last=g.social?.step
   apply(g,key,a)
   if(last!==g.social?.step&&a.type==='poll'){g.seq++;changed=true}
  }
  let i=g.keys.indexOf(key);g.active??={}
  if(a.type==='poll'&&now-g.active[i]<20000&&!changed)return view(g,key)
  g.active[i]=now
  if(a.type!=='poll')g.seq++
  if(typeof a.idem==='string'&&a.idem.length<60)g.receipts=[...(g.receipts||[]).slice(-44),a.idem+key]
  let ok=rev===undefined?await db.prepare('INSERT OR IGNORE INTO suppers(code,rev,data,expires) VALUES(?,1,?,?)').bind(code,JSON.stringify(g),now+ttl).run():await db.prepare('UPDATE suppers SET rev=rev+1,data=?,expires=? WHERE code=? AND rev=?').bind(JSON.stringify(g),now+ttl,code,rev).run()
  if(ok.meta.changes){
   if(a.type==='create')await db.prepare('DELETE FROM suppers WHERE expires < ?').bind(now).run()
   return view(g,key)
  }
 }
 throw Error('The room is busy. Please retry.')
}
