// Run from the repository root after npm ci --ignore-scripts --prefix tools.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const base=process.env.KOKORO_LOCAL,modules=(base||'tools')+'/node_modules/',root='public/manor/kokoro/'
const kokoro=modules+'kokoro-js/',ort=modules+'onnxruntime-web/dist/'
const {KokoroTTS}=await import(pathToFileURL(path.resolve(kokoro+'dist/kokoro.js')))
const voices=new KokoroTTS().voices
const hash=b=>createHash('sha256').update(b).digest('hex')
const parts=[],revision='1939ad2a8e416c0acfeecc08a694d14ef25f2231'
fs.mkdirSync(root,{recursive:true})
function emit(file,data){
 fs.writeFileSync(root+file,data)
 parts.push([file,data.length,hash(data)])
}
function split(id,data){
 for(let j=0;j<data.length;j+=8000000)emit(id+Math.floor(j/8000000)+'.bin',data.subarray(j,j+8000000))
}
async function get(file,expect){
 const res=base?null:await fetch('https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/'+revision+'/'+file)
 if(res&&!res.ok)throw Error(file+' '+res.status)
 const buf=base?fs.readFileSync(base+'/'+(file.startsWith('onnx/')?'model.onnx':'assets/'+file)):Buffer.from(await res.arrayBuffer())
 if(hash(buf)!==expect)throw Error('Unexpected file '+file)
 return buf
}
for(const [file,sha] of Object.entries({'config.json':'df34b4f930b23447cd4dc410fabfb42eb3f24e803e6c3f97d618fb359380a36f','tokenizer.json':'77a02c8e164413299b4b4c403b14f8e0e1c1b727db4d46a09d6327b861060a34','tokenizer_config.json':'be1cb066d6ef6b074b3f15e6a6dd21ac88ff3cdaedf325f0aaed686c70f75d20'}))emit(file,await get(file,sha))
split('graph',await get('onnx/model_quantized.onnx','fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478'))
split('kernel',fs.readFileSync(ort+'ort-wasm-simd-threaded.jsep.wasm'))
const code=fs.readFileSync(kokoro+'dist/kokoro.web.js','utf8')
if(!code.includes('Wg=Yg.env')||!code.includes('1.22.0-dev.20250409-89f8206ba4'))throw Error('Review changed bundle')
emit('engine.js',Buffer.from('// Kokoro.js 1.2.1 Apache-2.0. Local modification exports the bundled Transformers environment.\n'+code.replace('https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/','./profiles/').replace('caches.open("kokoro-voices")','caches.open("tellshade-embeddings-v1")')+'\nexport {Wg as runtimeEnv};\n'))
const bank=Object.keys(voices).map(v=>fs.readFileSync(kokoro+'voices/'+v+'.bin'))
if(!bank.every(b=>b.length===522240))throw Error('Voice length')
split('bank',Buffer.concat(bank))
const manifest={voices:Object.entries(voices).map(([id,{name,language,gender}])=>({id,name,language,gender})),parts,size:parts.reduce((a,b)=>a+b[1],0)}
fs.writeFileSync('game/voice-pack.json',JSON.stringify(manifest,null,1)+'\n')
console.log(manifest.size,manifest.voices.length)
