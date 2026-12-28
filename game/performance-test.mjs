import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {plot,rooms} from './story.mjs'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const index=JSON.parse(read('voice-index.json')),pairs=JSON.parse(read('spoken-lines.json'))
const source=read('speech.js')
 .replace('/*SOUNDSTAGE*/',()=>read('curve.js')+';'+read('production.js').replace('/*DIALOGUE*/',()=>read('voice-index.json')))
 .replace('/*LIVEAPI*/','locate,phrasing,')
 .replace('/*PACK*/',()=>read('voice-pack.json')).replace('/*CAST*/',()=>read('characterVoices.json'))
 .replace('/*LINES*/',()=>read('session-lines.json')).replace('/*TAKES*/',()=>read('studio-takes.json'))
const create=new Function('storeKV','const offline=false;'+source+';return voiceDesk')
const local=new Map(),store=(k,v)=>v===undefined?local.get(k):local.set(k,structuredClone(v))
const d=create(store),earlier=new Function(read('voices.js')+';return recordings')()
const ids=new Set()
let bytes=0
for(const [i,p] of d.cast.entries()){
 const {rows,files,profile}=index[i]
 assert.equal(p.voiceId,profile.voiceId)
 assert.equal(p.speed,profile.speed)
 const blocks=files.map(f=>{
  const b=readFileSync(new URL('../public/manor/'+f,import.meta.url))
  assert.equal(f,'dialogue-'+i+'-'+createHash('sha256').update(b).digest('hex').slice(0,14)+'.bin')
  assert(b.length<=1800000);bytes+=b.length
  return b
 })
 const ends=blocks.map(()=>0)
 for(const [t,[part,offset,length,n,id]] of Object.entries(rows)){
  assert.equal(offset,ends[part]);ends[part]+=length
  assert(length>50&&n>1000)
  assert.equal(blocks[part].readUInt16BE(offset)&0xffe0,0xffe0)
  const hit=d.locate(p,t)
  assert.equal(hit.id,i+'-'+id);assert.equal(files[part],hit.file)
  assert(!ids.has(hit.id));ids.add(hit.id)
 }
 assert.deepEqual(ends,blocks.map(x=>x.length))
 for(const t of Object.keys(earlier[i]||{}))if(!t.startsWith('@'))assert(d.locate(p,t),t)
 if(plot[i]?.last)assert(d.locate(p,plot[i].last),plot[i].last)
}
assert.equal(ids.size,pairs.length)
assert.equal(new Set(pairs.map(([i,t])=>d.locate(d.cast[i],t).id)).size,pairs.length)
const actors=JSON.parse(read('roles.json')).map(r=>r[0].split(' ')[0])
for(const [i,p] of d.cast.slice(0,6).entries()){
 for(const room of rooms.slice(1).map(r=>r.toLowerCase())){
  for(const [j,name] of actors.entries()){
   if(j!==i)assert(d.locate(p,'I saw '+name+' in the '+room+'. That was a while ago.'))
  }
  assert(d.locate(p,'I saw you in the '+room+'. I can’t say how long you stayed.'))
  assert(d.locate(p,'I can place them in the '+room+'. I can’t tell you where they went afterwards.'))
 }
 assert.deepEqual(d.phrasing(p,'You asked me, “Whatever happened to that lilac scarf?”'),['You asked me,','Whatever happened to that lilac scarf?'])
}
const original=d.cast[1]
d.cast[1]=d.clean({...original,voiceId:d.voices.find(v=>v.id!==original.voiceId).id},1)
d.save()
const changed=create(store)
assert.equal(changed.phrasing(changed.cast[1],'You said, “I was working late.”').length,1)
for(const [i,t] of pairs)assert.equal(!!changed.locate(changed.cast[i],t),i!==1)
changed.cast[1]=original;changed.save()
assert.deepEqual(create(store).cast,d.release.cast.map((p,i)=>d.clean(p,i)))
console.log('Verified',ids.size,'performances,',bytes,'bytes, isolated recast, reload and restore.')
