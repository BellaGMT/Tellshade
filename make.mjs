import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8')
const classic=f=>read('game/'+f).replace(/^import .+$/gm,'').replace(/^export /gm,'')
let html=read('game/play.html')
const studio=read('game/three.js')+';\n'+classic('studio.js').replace('/*MODELS*/',()=>classic('models.js')).replace('WASM_BYTES',fs.readFileSync('game/raster.wasm').toString('base64'))+';'+classic('manipulate.js')
const speech=classic('speech.js').replace('/*SOUNDSTAGE*/',()=>classic('curve.js')+';'+classic('production.js').replace('/*DIALOGUE*/',()=>JSON.stringify(JSON.parse(read('game/voice-index.json'))))).replace('/*LIVEAPI*/','warm,prepareScene,prime,anticipate,perform,phrasing,cacheLines,locate,invalidate,sameProfile,rebuild,').replace('/*PACK*/',()=>read('game/voice-pack.json')).replace('/*CAST*/',()=>read('game/characterVoices.json')).replace('/*LINES*/',()=>read('game/session-lines.json')).replace('/*TAKES*/',()=>JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(read('game/studio-takes.json'))).map(([n,v])=>[n,{...v,src:n+'.mp3'}]))))
let js='const roles='+read('game/roles.json')+';\n'+classic('scripts.mjs')+';\n'+'const society=(()=>{'+classic('dialogue.mjs')+';'+classic('society.mjs')+';return society})();\n'+['behavior.mjs','parlour.mjs','routes.mjs','story.mjs','things.mjs','continuity.mjs','reactions.mjs','engine.mjs','acting.js','inez.js','cast.js','voices.js','reel.js','direction.js','play.js'].map(classic).join('\n;\n')
js=js.replace('/*LISTEN*/',()=>classic('listen.js')+';'+classic('casting.js')).replace('/*AUDIO*/',()=>speech+';'+classic('footwear.js')+';'+classic('ambience.js').replace('/*PERFORMANCE*/',()=>classic('performance.js')).replace('/*BANK*/',()=>fs.readFileSync('public/manor/steps.mp3').toString('base64')).replace('/*CREDITS*/',()=>read('licenses/Footsteps.txt').replaceAll('\n','<br>'))).replace('/*WORLD*/',()=>classic('supper.js')+';'+classic('journal.js')+';'+classic('transcript.js')+';'+studio+';'+classic('examine.js')+';'+classic('interview.js')+';'+classic('manor.js').replace('/*ENCOUNTERS*/',()=>classic('encounters.js')).replace('/*INTERIOR*/',()=>classic('interior.js')+';'+classic('seating.js')).replace('/*ATLAS*/',()=>classic('atlas.js')).replace('/*EXPLORE*/',()=>classic('explore.js')+';'+classic('passage.js')+';'+classic('props.js'))+';'+classic('rehearsal.js')+';'+classic('cinema.js'))
html=html.replace('/*STAGE*/',()=>read('game/manor.css')+read('game/atlas.css')+read('game/examine.css')+read('game/transcript.css')+read('game/listen.css')+read('game/casting.css'))
let compile=offline=>html.replace('/*BUNDLE*/',()=>'(()=>{"use strict";const offline='+offline+';\n'+js+'\n})();')
new Function(js)
fs.writeFileSync('public/manor/play.html',compile(false))
if(process.argv[2]){
 let file=compile(true),imgs={},audio={}
 for(let fn of fs.readdirSync('public/manor')){
  if(fn.endsWith('.html')||!fs.statSync('public/manor/'+fn).isFile())continue
  if(fn.startsWith('dialogue-')&&fn.endsWith('.bin')){
   audio[fn]='data:application/octet-stream;base64,'+fs.readFileSync('public/manor/'+fn).toString('base64')
   continue
  }
  if(fn.endsWith('.js'))continue
  let url='data:'+({jpg:'image/jpeg',mp3:'audio/mpeg',woff:'font/woff'})[fn.split('.')[1]]+';base64,'+fs.readFileSync('public/manor/'+fn).toString('base64')
  if(/^\d+\.jpg$/.test(fn))imgs[parseInt(fn)]=url
  else file=file.replaceAll(fn,url)
 }
 file=file.replace("const sky=r=>el('sky').style.backgroundImage='url('+r+'.jpg)'","const backgrounds="+JSON.stringify(imgs)+";const sky=r=>el('sky').style.backgroundImage='url('+backgrounds[r]+')'").replace('src="\'+j+\'.jpg"','src="\'+backgrounds[j]+\'"')
 file=file.replace("study.src='inez.html'",()=>"study.srcdoc=new TextDecoder().decode(Uint8Array.from(atob('"+fs.readFileSync('public/manor/inez.html').toString('base64')+"'),v=>v.charCodeAt(0)))")
 file=file.replace('const offline=true;',()=> 'const offline=true,bundled='+JSON.stringify(audio)+';').replace('await fetch(file)','await fetch(bundled[file]||file)')
 fs.writeFileSync(process.argv[2],file)
}
