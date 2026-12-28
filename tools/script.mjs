// Resolve the same tokenizer and language-specific phonemizer used in the browser.
import fs from 'node:fs'
import path from 'node:path'
import {KokoroTTS} from 'kokoro-js'
import {AutoTokenizer,env} from '@huggingface/transformers'
env.allowRemoteModels=false
env.localModelPath=path.resolve('public/manor')+'/'
const model=new KokoroTTS(null,await AutoTokenizer.from_pretrained('kokoro'))
model.generate_from_ids=t=>Array.from(t.data,Number)
const cast=JSON.parse(fs.readFileSync(process.argv[2])).cast
const index=JSON.parse(fs.readFileSync('game/spoken-lines.json'))
const lines=[]
for(const [i,text] of index){
 const p=cast[i],voice=p.voiceId
 let spoken=text
 for(const [from,to] of Object.entries(p.pronunciations||{}))spoken=spoken.replaceAll(from,to)
 const spacing=p.spacing??110
 const chunks=spacing===110?[spoken]:spoken.match(/[^.!?;\n]{1,200}(?:[.!?;]+|\s|$)|\S{1,200}/g)||[spoken]
 const segments=[]
 for(const part of chunks)if(part.trim())segments.push(await model.generate(part.trim(),{voice}))
 const ids=segments.length===1?segments[0]:segments
 lines.push({i,text,voice,speed:p.speed,spacing,ids})
}
fs.writeFileSync(process.argv[3],JSON.stringify(lines))
