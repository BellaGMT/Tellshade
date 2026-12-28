// Evidence available to a camera. Deliberately accepts no script or suspect identity.
import {startingProps} from './things.mjs'
export const toastLine='I invited each of you because I trust your discretion.'
export const hostGlass=()=>({id:'host-crystal',owner:6,slot:'hand',kind:'glass',fill:36,lip:null,prints:0})
export const wardrobe=[
 ['Inez Rios','book','trench scarf freckles pencil','write'],
 ['Vera Blackwood','pearls','column gloves hairpin','seam'],
 ['Ada Finch','pages','spectacles cuffs wristwatch','specs'],
 ['Bram Vale','ribbon','pocket epaulettes loop moustache','square'],
 ['Luc March','music','repair bow fingers','note'],
 ['Nell Pike','keys','apron rolls bun','keys'],
 ['Gideon Blackwood','glass','dinner-coat cravat moustache','toast']
]
export const moves={
 write:[0,'Opens her notebook and writes.','book','looks down'],
 lift:[0,'Lifts the glass by its stem.','glass','tracks rim'],
 sip:[0,'Takes a sip from the glass.','glass','eyes lower'],
 seam:[1,'Smooths the seam of her left glove.','','one brow raised'],
 specs:[2,'Pushes her spectacles up her nose.','','eyes lower'],
 square:[3,'Squares his shoulders.','','tightens jaw'],
 note:[4,'Flexes his little finger.','','listens'],
 keys:[5,'Gathers her keys in one fist.','keys','glances aside'],
 toast:[6,'Raises his glass.','glass','addresses the table'],
 silver:[5,'Lifts the silver from the table.','silver','eyes lower'],
 glance:[1,'Looks across at Luc.','','looks right'],
 answer:[4,'Looks back at Vera.','','looks left']
}
export const wearFlags=['wetHair','damp','mud','noGloves','untidy','tear','missingButton','dust','smudge','rolled']
export function fabricFlags(flags){
 return Object.fromEntries(wearFlags.filter(k=>flags?.[k]===true).map(k=>[k,true]))
}
export function costume(i,all){
 const wear=all?.['wear'+i],held=Object.values(all||{}).find(o=>o.owner===i&&o.slot==='hand')
 return {condition:fabricFlags(wear?.condition),hidden:all?!(wear?.owner===i&&wear.slot==='worn'):i===3,stain:!!wear?.stain,
  held:held?{...held}:null}
}
export function replayDress(events,index){
 const all=startingProps()
 for(const event of events.slice(0,index+1))if(event[7])Object.assign(all,event[7])
 return all
}
export function memoryOf(i,kit){
 const o=kit?.held
 const held=o?.owner===i&&o.slot==='hand'?{id:o.id,kind:o.kind,slot:o.slot,owner:i,fill:o.fill,lip:o.lip,prints:o.prints,open:o.open,revision:o.revision}:null
 return {condition:fabricFlags(kit?.condition),hidden:!!kit?.hidden,stain:!!kit?.stain,held}
}
export function possible(i,k,kit){
 const rule=moves[k]
 if(k==='seam'&&kit?.condition?.noGloves)return false
 if(!rule||rule[0]!==i&&!(i>=0&&i<6&&['lift','sip'].includes(k))||!kit)return false
 const needs=rule[2],held=kit.held
 if(needs==='glass'||needs==='silver')return held?.kind===needs&&held.owner===i&&held.slot==='hand'
 if(held&&['specs','seam','note','write'].includes(k))return false
 return !needs||(!kit.hidden&&wardrobe[i][1]===needs)
}

// Test and authoring API. Use a known checkpoint, never a witness's statement,
// as the authority for comparison. Timestamps are local to each story phase.
export function continuityErrors(sample,authority){
 const {i,kit,motion,parts,face,phase,ms}=sample,errors=[]
 if(!wardrobe[i]||!kit)return ['missing actor or appearance']
 if(!Number.isInteger(phase)||phase<0||phase>8||!Number.isFinite(ms)||ms<0)errors.push('timestamp')
 if(i===6&&phase!==1&&motion==='toast')errors.push('host phase')
 const correct=costume(i,authority)
 if(i<6){
  for(const piece of wardrobe[i][2].split(' '))if(!parts.includes(piece))errors.push('missing '+piece)
  const wear=authority?.['wear'+i]
  if(wear?.slot==='worn'&&(wear.owner!==i||wear.kind!==wardrobe[i][1]))errors.push('wrong kit')
  if(i===3&&wear?.slot==='worn'&&!wear.revision)errors.push('initial ribbon')
  if(kit.hidden!==correct.hidden)errors.push('accessory state')
  if(JSON.stringify(fabricFlags(kit.condition))!==JSON.stringify(correct.condition))errors.push('fabric flags')
  if(!!kit.stain!==correct.stain)errors.push('fabric state')
 }else for(const piece of wardrobe[i][2].split(' '))if(!parts.includes(piece))errors.push('missing '+piece)
 const hand=kit.held
 if(hand&&(hand.owner!==i||hand.slot!=='hand'))errors.push('ownership')
 if(hand?.id!=='supper-silver'&&i!==6&&JSON.stringify(memoryOf(i,kit).held)!==JSON.stringify(memoryOf(i,correct).held))errors.push('holding')
 if(hand?.id==='supper-silver'&&(i!==5||phase!==1||correct.held))errors.push('service setting')
 if(i===6&&hand&&hand.id!=='host-crystal')errors.push('wrong glass')
 if(motion){
  if(!moves[motion])errors.push('missing animation')
  else{
   if(!possible(i,motion,kit))errors.push('impossible action')
   if(face!==moves[motion][3])errors.push('expression')
  }
 }
 if(sample.camera&&JSON.stringify(memoryOf(i,kit))!==JSON.stringify(memoryOf(i,sample.camera)))errors.push('outdated portrait')
 return errors
}
