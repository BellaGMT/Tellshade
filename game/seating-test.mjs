// Run with node game/seating-test.mjs. Exercise the live drawing functions,
// including the render between a synchronous seat reservation and motion tick.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const src=name=>readFileSync(new URL(name+'.js',import.meta.url),'utf8')
let depth=0,paths=0,frames=0
function finite(...args){
 for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),'non-finite drawing argument')
}
class Path2D{
 addPath(p,m){finite(...Object.values(m))}
 constructor(path=""){assert(!/NaN|Infinity|undefined/.test(path),String(path));paths++}
}
const pen=new Proxy({
 save(){depth++},restore(){assert(depth>0);depth--},
 createLinearGradient(){return {addColorStop:finite}}
},{get:(o,k)=>o[k]??finite})
// Test-only fault injection. No diagnostics or rig handles are exported by the game.
const rig=src('inez').replace('const springs={}', 'const springs={}; probe.set(springs)')
const interior=src('interior')
let springs
const setup=new Function('Path2D','probe',['const window={}',readFileSync(new URL('things.mjs',import.meta.url),'utf8').match(/const lipColor=.*/)[0],src('acting'),rig,src('cast'),
 src('manor').split('const control=')[0].split('(()=>{')[1],
 readFileSync(new URL('routes.mjs',import.meta.url),'utf8').split('export function planHouse(){')[1].split('for(const q of interiors.slice')[0],
 interior.match(/const perspective=.*/)[0],src('passage').match(/const smooth01=.*/)[0],
 'let now=0,hero,seatGoal=0,hover=null;const s={},players=new Map(),local=true,free=()=>true',
 src('seating'),
 'return {seatChannels,ensemble,worldInez,benches,takeSeat,seatMotion,seatMark,begin(a,r){hero=a;s.room=r;players.clear();players.set(a.i,a)},time(dt){return now+=dt}}'
].join('\n'))
const api=setup(Path2D,{set(v){springs=v}})
for(let i=0;i<7;i++){
 const a={i,gear:{},sole:finite,mood:0,rot:-1.3,phase:0,spin:0,walk:0}
 function draw(dt){
  const t=api.time(dt),before=paths
  if(i)api.ensemble.render(pen,a,t)
  else{
   api.worldInez(pen,t,a.mood,a.talk,a.gaze,a.down,a)
   assert(Object.values(a.modelPose).every(Number.isFinite))
  }
  assert.equal(depth,0)
  assert(paths-before>20,'incomplete character')
  for(const item of Object.values(i?a.joints:springs))if(item&&typeof item==='object')finite(...Object.values(item))
  frames++
 }
 for(const r of Object.keys(api.benches).map(Number)){
  api.begin(a,r)
  const m=api.seatMark(i)
  a.x=m.x;a.y=m.y;a.h=m.scale*(i?api.ensemble.profiles[i].H:552)
  const dt=r===8?1/60:1/30
  draw(dt)
  api.takeSeat(a)
  assert.equal(a.seating.stage,0)
  for(const [k,d] of Object.entries(api.seatChannels)){
   assert.equal(typeof a.seating[k],typeof d,k);finite(a.seating[k])
  }
  draw(dt)
  for(let j=0;j<Math.ceil((r===8?33:3)/dt);j++){
   api.seatMotion(a,dt,true)
   a.writing=a.seating.write
   a.talk=a.speaking=j*dt>10&&j*dt<14
   draw(dt)
  }
  assert.equal(a.sit,1)
  assert.equal(a.seating.contact,1)
  // Repair both position and velocity, even on the way out of the seat.
  const cache=i?a.joints:springs
  const damage=()=>{
   for(const joint of Object.values(cache))if(joint&&typeof joint==='object'&&'v' in joint){
    joint.v=NaN;joint[i?'x':'p']=Infinity
   }
  }
  damage()
  a.seating.focus=NaN;delete a.seating.body;a.seating.pad=Infinity
  a.stride[-1].lift=NaN;a.rot=NaN
  draw(dt)
  for(let j=0;j<130&&a.seating;j++){api.seatMotion(a,dt,false);draw(dt)}
  assert.equal(a.sit,0);assert.equal(a.seating,null)
  damage();a.walk=.83;a.phase+=.5;draw(dt)
 }
}
console.log('7 rigs × 4 seats, including recovery:',frames,'frames,',paths,'paths')
