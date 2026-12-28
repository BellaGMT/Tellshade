import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {view,room,apply} from './engine.mjs'
import {takes} from './scripts.mjs'
import {parseAnswer} from './dialogue.mjs'
const data=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const {cast,reels}=new Function('takes',data('voices.js')+';'+data('reel.js')+';'+data('direction.js')+';return {cast:deliveryLibrary.cast,reels}')(takes)
assert.equal(new Set(cast.map(a=>a.speaker)).size,7)
for(const [i,p] of cast.entries()){
 assert.equal(Object.keys(p.emotions).length,18)
 assert.equal(takes[i][9],'I thought I heard someone in the library. But when I opened the door, there was nobody there.')
 for(let k=0;k<10;k++){
  const [file,len,env,phones,power]=reels[i][k]
  assert.equal(phones.length,power.length)
  assert.ok(Math.abs(len-env.length*.04)<.045)
  assert.ok(phones.match(/[EAOB]/))
 }
 for(const [file] of Object.values(p.recordings))assert.ok(existsSync(new URL('../public/manor/'+file,import.meta.url)),file)
}
const g=room('VOICE','you',0),go=(type,o={})=>{apply(g,'you',{type,p:g.p,...o});return view(g,'you')}
go('start',{mode:'sleuth'});go('ready')
const say=(j,text)=>{
 const v=go('typed',{j,text})
 assert.equal(v.feed.at(-2).t,text);assert.equal(v.feed.at(-1).from,j)
 assert.ok(v.feed.at(-1).t)
 return v.feed.at(-1).t
}
for(let j=1;j<6;j++){
 assert.equal(say(j,'Good evening. Who are you?'),takes[j][0])
 say(j,'Why were you invited?');say(j,'Did you see Inez?')
 say(j,'Were you with '+(j===4?'Bram':'Luc')+'?')
 say(j,'What did I say?')
 assert.equal(say(j,'May I have the contents of your secret file?'),takes[j][12])
}
assert.equal(say(2,'Did you check the figures?'),takes[2][10])
assert.equal(say(2,'How many times did you count?'),takes[2][11])
assert.equal(say(2,'What did you count?'),takes[2][15])
assert.deepEqual(parseAnswer('I was in the library with Vera.',{j:3,k:'alibi'},0),{code:'place6',witness:1})
assert.notEqual(parseAnswer('I wasn’t in the library.',{j:3,k:'alibi'},0).code,'place6')
g.loc[0]=8;g.loc[1]=8;g.keys[1]='vera'
go('perch',{down:true,r:8,x:741,y:759})
assert.throws(()=>apply(g,'vera',{type:'perch',down:true,p:1,r:8,x:741,y:759}),/occupied/)
go('perch',{down:false,r:8});apply(g,'vera',{type:'perch',down:true,p:1,r:8,x:741,y:759})
assert.equal(view(g,'you').perch,1)
console.log('Audition takes, delivery curves, free-text interviews, alibis and exclusive seat claims passed')
