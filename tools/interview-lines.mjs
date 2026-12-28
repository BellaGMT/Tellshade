// Enumerate speech, never testimony. Only the simulation selects a reply.
import {rooms} from '../game/story.mjs'
import roles from '../game/roles.json' with {type:'json'}
import fs from 'node:fs'
const path='game/spoken-lines.json'
const lines=JSON.parse(fs.readFileSync(path)),keys=new Set(lines.map(p=>JSON.stringify(p)))
const before=lines.length
for(let i=0;i<6;i++){
 const say=t=>{const pair=[i,t],key=JSON.stringify(pair);if(!keys.has(key)){lines.push(pair);keys.add(key)}}
 const names=roles.slice(0,6).map(r=>r[0].split(' ')[0]).filter((_,j)=>i!==j)
 for(const room of rooms.slice(1).map(r=>r.toLowerCase())){
  say('I’m here in the '+room+'. Why do you ask?')
  say('I saw you in the '+room+'. I can’t say how long you stayed.')
  say('I can place them in the '+room+'. I can’t tell you where they went afterwards.')
  for(const name of names)say('I saw '+name+' in the '+room+'. That was a while ago.')
 }
 for(const name of names){
  for(const text of [' confirms it.',' says you weren’t together.',' can’t confirm that.',' told me,'])say(name+text)
  say('Ask '+name+' about this.')
 }
 for(const t of ['You asked me,','You said,','You heard me.', 'Last time you said,','Is that still your account?', 'That changes things.', 'You gave me two rooms for the same minute.','I saw you open the private drawer.','I saw you tear up a paper.','You slipped something into your pocket.','You stopped to listen at the door.','I saw you move the glass.','We’ve crossed paths twice now.','I saw you near the desk.','I saw the watch in your hand.','You two have spoken more than once.','I couldn’t put you anywhere with certainty.','I wasn’t with them. Try asking them directly.','What’s happened? I heard a bell.','I can’t put a time to it. Ask them yourself.'])say(t)
 for(let n=3;n<=10;n++){
  if(n>=4)say('That’s '+n+' times you’ve asked. I’m done with that subject.')
  say('We’ve been over this '+n+' times. Give me a moment.')
 }
}
if(lines.length!==before)fs.writeFileSync(path,JSON.stringify(lines,null,1)+'\n')
console.log(lines.length-before,'new replies')
