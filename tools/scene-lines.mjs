// This build list covers the role-specific scene scripts and acoustic fragments.
// Feed the resulting manifest to tools/dialogue.py --append.
import fs from 'node:fs'
import {duets,riffs,snatch} from '../game/parlour.mjs'
import {exchanges} from '../game/behavior.mjs'
import {plot,rooms} from '../game/story.mjs'
import roles from '../game/roles.json' with {type:'json'}
const file='game/spoken-lines.json'
const rows=JSON.parse(fs.readFileSync(file)),seen=new Set(rows.map(r=>JSON.stringify(r)))
function add(i,text,partial=true){
 for(const item of partial?[text,snatch(text)]:[text]){
  const k=JSON.stringify([i,item])
  if(!seen.has(k)){seen.add(k);rows.push([i,item])}
 }
}
for(const [key,kind,...lines] of duets)lines.forEach((t,k)=>add(+key[k%2],t))
for(let i=0;i<6;i++){
 for(const v of Object.values(riffs))add(i,v[i])
 for(const v of Object.values(exchanges))add(i,v[i],false)
 add(i,plot[i].alibi)
 add(i,'It’s Gideon. He’s dead. They found him in the library.')
 add(i,['Where did the bell find you?','When did you last see my father?','How many seconds between the two bells?','Account for the blackout, please.','Did the music stop before the lights went?','Who else was in the passage?'][i])
 for(const line of ['Yes. We were together.','No. I was somewhere else.','I couldn’t swear to it.',i===1?'Please. Just until they stop talking about him.':'Vera… would you like me to stay?'])add(i,line)
 add(i,['I can’t write that sentence yet.','I’m sorry. Whatever you wanted to ask me earlier… I can’t.','He was just… we were just speaking to him.','Keep the doorway clear. I’ll take names.','I can still hear the last bar. How absurd.','I called him twice. He didn’t answer.'][i])
 for(const r of rooms.slice(1)){
  if(i)add(i,'Was Inez with you in the '+r.toLowerCase()+' when it went dark?')
  add(i,'I was in the '+r.toLowerCase()+'.')
 }
 for(const [name] of roles.slice(0,6))add(i,'I’ll speak to '+name.split(' ')[0]+' myself.',false)
}
fs.writeFileSync(file,JSON.stringify(rows,null,1)+'\n')
console.log(rows.length,'lines')
