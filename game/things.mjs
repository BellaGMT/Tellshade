// Props have one address: a surface, a room floor, a character slot or a container.
// Paper copies are knowledge. They deliberately never move the original.
export const lipColor=['#a84234','#89243b',null,null,null,null]
export const personalKit=['Reporter’s book','Pearl necklace','Account sheets','Medal ribbon','Piano score','Brass keys']
export const cartLimits=(x,y,w=106)=>[x-w-83+Math.min(0,(900-x)*.052),y-107,x+w+83+Math.max(0,(900-x)*.052),y+52]
export function startingProps(){
 const all={}
 function put(id,name,r,x,y,kind,extra={}){
  all[id]={id,name,r,x,y,kind,owner:null,slot:'surface',revision:0,...extra}
 }
 put('glass','Crystal glass',1,1000,462,'glass',{fill:57,lip:lipColor[1],prints:1})
 put('bottle','Claret bottle',1,1330,540,'bottle',{fill:68})
 put('jewelbox','Jewelry box',6,515,434,'wood',{open:false})
 put('cart','Drinks cart',1,1390,688,'wood')
 put('wick','Table candle',1,697,459,'wax',{lit:true,wax:100,since:0})
 put('drawer','Desk drawer',5,691,496,'wood',{open:false})
 put('letter','Ivory envelope',5,691,495,'paper',{slot:'drawer',open:false})
 put('canvas','Framed landscape',7,1607,178,'wood',{open:false})
 put('curtain','Long curtain',4,1191,258,'cloth',{open:false})
 put('watch','Pocket watch',6,1389,426,'watch',{open:false})
 put('casebook','Brass bookend',6,1408,406,'brass')
 for(let i=0;i<6;i++){
  put('wear'+i,personalKit[i],null,0,0,['book','pearls','pages','ribbon','music','keys'][i],{owner:i,slot:i===3?'pocket':'worn',original:i,ink:lipColor[i],stain:false})
 }
 for(const [r,x,y] of [[1,906,273],[2,264,245],[3,917,250],[4,920,232],[5,911,256],[6,905,260],[7,1158,322],[8,900,332],[9,709,204]])
  put('pane'+r,'Window',r,x,y,'window',{open:false})
 return all
}
export function propsFor(g){
 if(!g.things)g.things=startingProps()
 if(g.things.wear3?.slot==='worn'&&!g.things.wear3.revision)g.things.wear3.slot='pocket'
 if(!g.things.bottle){const a=startingProps();g.things.bottle={...a.bottle,x:g.things.cart.x-60};g.things.jewelbox=a.jewelbox}
 return g.things
}
export function accessibleProps(g,i,where){
 const local=g.loc[i],all=propsFor(g),out={}
 for(const [id,o] of Object.entries(all)){
  if(o.slot==='gone'||o.slot==='drawer'&&!all.drawer.open)continue
  if(o.owner!==null){
   if(o.owner!==i&&(where[o.owner]!==local||g.p===2))continue
   if(o.owner!==i&&o.slot==='pocket'){
    // A stain is on the coat, even when the accessory is out of sight.
    if(id==='wear'+o.owner)out[id]={owner:o.owner,slot:'absent',stain:o.stain,...(o.condition?{condition:{...o.condition}}:{})}
    continue
   }
  }else if(o.r!==local||g.p===2)continue
  out[id]={...o}
 }
 return out
}
export function propEvent(g,i,what,delta,at){
 const all=propsFor(g),[phase,ms,room,x,y]=at||[g.p,Math.max(0,Date.now()-g.cue),g.loc[i],...(g.places?.[i]||[900,660])]
 const change={}
 for(const [id,patch] of Object.entries(delta)){
  const prev=all[id]
  all[id]=change[id]={...prev,...(prev?.sipped?{sipped:false}:{}),...patch,id,revision:(prev?.revision||0)+1,changed:[phase,ms]}
 }
 ;(g.ledger??=[]).push([phase,ms,i,room,x,y,what,change])
}
export function waxLeft(o,p,ms){
 const seconds=[0,0,300,360,720,900,1380,1620,1800][p]+ms/1000
 return Math.max(20,o.wax-(o.lit?Math.max(0,seconds-o.since)*.034:0))
}
export function touchProp(g,i,a,where){
 const fail=(x,msg='That object is no longer here.')=>{if(!x)throw Error(msg)}
 const room=g.loc[i],all=propsFor(g),bag=accessibleProps(g,i,where)
 const id=a.id,op=a.op
 fail(typeof id==='string'&&Object.hasOwn(bag,id)&&[1,3,5].includes(g.p)&&where[i]===room)
 const o=bag[id],hand=Object.values(bag).find(z=>z.owner===i&&z.slot==='hand')
 fail(o.revision===a.rev,'Someone moved it. Look again.')
 const pos=g.places?.[i]||[0,0],near=(x,y)=>Math.abs(pos[0]-x)<272&&Math.abs(pos[1]-y)<600
 const mine=o.owner===i,kit=id==='wear'+i
 fail(mine||o.owner===null&&near(o.x,o.y),'Walk closer first.')
 const update=(text,patch,extra={})=>propEvent(g,i,text,{[id]:patch,...extra})
 const free=()=>fail(!hand,'Put away the item in your hand first.')
 const held=()=>fail(mine&&o.slot==='hand','Take it in your hand first.')
 const carry={slot:'hand',owner:i,r:null,x:null,y:null}
 const portable=['glass','paper','watch'].includes(o.kind)
 const laid={slot:'floor',r:room,x:Math.round(pos[0]),y:Math.round(pos[1]),owner:null}
 if(op==='look'){
  const viewed=(g.examined??={})[i]??=[]
  if(!viewed.includes(id))viewed.push(id)
 }else if(op==='toggle'&&['curtain','canvas','drawer','letter','watch','jewelbox','pane'+room].includes(id)){
  update((o.open?'Closed ':'Opened ')+o.name,{open:!o.open,...(id==='letter'?{unsealed:true}:{})})
  if(id==='curtain'&&!o.open){g.pass??={};g.pass[i]=true}
 }else if(op==='take'&&portable&&o.owner===null){
  free();update('Picked up '+o.name,id==='glass'?{...carry,prints:o.prints+1}:carry,id==='letter'&&o.slot==='drawer'?{drawer:{outline:true}}:{})
 }else if(op==='hide'&&portable&&o.kind!=='glass'){
  held();update('Pocketed '+o.name,{slot:'pocket'})
 }else if(op==='show'&&mine&&o.slot==='pocket'){
  if(!kit)free()
  update('Brought out '+o.name,{slot:kit?'worn':'hand'})
 }else if(op==='remove'&&kit&&o.slot==='worn'){
  update('Put away '+o.name,{slot:'pocket'})
 }else if(op==='drop'&&portable){
  held();update('Set down '+o.name,laid)
 }else if(op==='return'&&portable){
  held();const home=startingProps()[id]
  fail(home&&home.r===room&&near(home.x,home.y)&&(id!=='letter'||all.drawer.open),'Return to its original spot first.')
  update('Returned '+o.name,{slot:home.slot,x:home.x,y:home.y,r:home.r,owner:null})
 }else if(op==='give'&&portable){
  held()
  const j=a.j
  fail(Number.isInteger(j)&&j>=0&&j<6&&j!==i&&where[j]===room)
  const other=g.places?.[j]
  if(other)fail(near(...other),'Move closer to them.')
  fail(!Object.values(all).some(x=>x.owner===j&&x.slot==='hand'),'Their hands are full.')
  update('Passed '+o.name+' to guest '+(j+1),{owner:j,...(id==='glass'?{prints:o.prints+1}:{})})
 }else if(op==='tear'&&id==='letter'&&o.open){
  held()
  update('Tore the letter',{slot:'gone',owner:null},{leftHalf:{...carry,kind:'paper',name:'Left fragment',open:true},rightHalf:{...laid,kind:'paper',name:'Right fragment',open:true}})
 }else if(op==='wipe'&&id==='glass'){
  update('Wiped the glass',{lip:null,prints:0})
 }else if(op==='sip'&&id==='glass'&&o.fill>0){
  held();update('Drank from the glass',{sipped:true,fill:Math.max(0,o.fill-18),prints:o.prints+1,lip:lipColor[i]||o.lip})
 }else if(op==='spill'&&id==='glass'&&o.fill>0){
  held();update('Spilled wine',{fill:0},{['wear'+i]:{stain:true},spill:{...laid,kind:'mark',name:'Claret stain'}})
 }else if(op==='wick'&&id==='wick'){
  const ms=Date.now()-g.cue
  update(o.lit?'Extinguished candle':'Lit candle',{lit:!o.lit,wax:waxLeft(o,g.p,ms),since:[0,0,300,360,720,900][g.p]+ms/1000})
 }else if(op==='roll'&&id==='cart'){
  const x=o.x===1390?1500:1390
  const [l,t,r,b]=cartLimits(x,o.y)
  for(let k=0;k<6;k++)if(where[k]===1&&g.places?.[k]){
   const [u,v]=g.places[k];fail(!(u>l&&u<r&&v>t&&v<b),'Someone is in the way. Stand in front of the cart.')
  }
  update('Rolled the cart',{x,oldX:o.x},{bottle:{x:x-60}})
 }else fail(false)
}
