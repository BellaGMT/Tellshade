import {room,apply,view} from './game/engine.mjs'
import assert from 'node:assert/strict'
const cuts=['Notch','Hole'],pairs=['Moth','Rose','Key'].flatMap(x=>cuts.map(y=>[x,y]))
let total=0
function* orders(a){if(!a.length)yield [];else for(let x of a)for(let r of orders(a.filter(z=>x!==z)))yield [x,...r]}
let key='blackwood',g=room('test',key,0)
g.p=6;g.pins={C:1,R:3,P:2,G:4,T:5}
for(let bands of orders(pairs)){
 for(let k=0;k<6;k++)for(let exit of ['Gallery','Pantry'])for(let G of cuts)for(let P of cuts){
 Object.assign(g,{bands,k,exit,old:{G,P}})
 const docs=Object.fromEntries(view(g,key).docs.map(x=>[x.id,x.val]))
 const matches=docs.R.split('\n').map((x,i)=>x.endsWith(docs.C+' / '+docs[docs.T[0]])?i:-1).filter(x=>x!==-1)
 assert.deepEqual(matches,[k]);assert.equal(docs.T,exit);total++
 }
}
console.log(total,'cases, single correct match every time')
