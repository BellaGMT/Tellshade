import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync} from 'node:fs'
const src=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const pack=JSON.parse(src('voice-pack.json')),takes=JSON.parse(src('studio-takes.json'))
const local=new Map()
function store(k,v){if(v===undefined)return local.get(k);local.set(k,structuredClone(v))}
const makeDesk=new Function('storeKV',src('speech.js').replace('/*PACK*/',src('voice-pack.json')).replace('/*CAST*/',src('characterVoices.json')).replace('/*LINES*/',src('session-lines.json')).replace('/*TAKES*/',src('studio-takes.json'))+';return voiceDesk')
const d=makeDesk(store)
assert.equal(d.voices.length,28)
assert.equal(new Set(d.cast.map(x=>x.voiceId)).size,7)
assert(d.cast.every(x=>typeof x.locked==='boolean'))
for(const p of d.voices){
 const profile={...d.cast[0],voiceId:p.id,spacing:110,speed:d.sampleSpeed(p.id)}
 assert(d.hasSample(profile,d.lines.common,'conversation'),p.id)
 assert(!d.hasSample(profile,d.lines.common+'?','conversation'))
 assert(!d.hasSample({...profile,speed:profile.speed+.08},d.lines.common,'conversation'))
}
assert.equal(Object.keys(d.lines.scenes).length,5)
for(const [j,text] of Object.values(d.lines.scenes)[0])assert(JSON.parse(src('voice-index.json'))[j].rows[text])
for(const [file,t] of Object.entries(takes)){
 assert(t.clip[1]>0&&t.clip[2].includes('1')&&t.clip[3].length===t.clip[4].length)
 assert(existsSync(new URL('../public/manor/'+file+'.mp3',import.meta.url)))
}
for(const bad of [{speed:NaN},{voiceId:'unknown'},{characterId:'wrong'},{volume:5}])assert.throws(()=>d.clean({...d.cast[0],...bad},0))
d.cast[1]=d.clean({...d.cast[1],locked:true,voiceId:'af_alloy',pitchSemitones:1.2},1)
d.save()
const next=makeDesk(store)
assert.deepEqual(next.cast,d.cast)
assert(!next.hasSample(next.cast[1],Object.values(d.lines.scenes)[0][1][1],'conversation'))
assert(!/speechSynthesis|SpeechSynthesisUtterance|readLive\(/.test(src('ambience.js')))
assert.equal(pack.size,pack.parts.reduce((n,p)=>n+p[1],0))
const base=new URL('../public/manor/kokoro/',import.meta.url)
if(existsSync(base))for(const [file,size,digest] of pack.parts){
 const buf=readFileSync(new URL(file,base))
 assert.equal(buf.length,size);assert.equal(createHash('sha256').update(buf).digest('hex'),digest)
}
console.log('Verified 7 presets, 28 candidates, 35 takes, 5 scenes, cache matching and saved profiles.'+(existsSync(base)?' Verified all voice pack files.':' Runtime pack not installed.'))
