// Only an authorized public assembly or an actual sighting is eligible.
// Shared beats use the same server-clock origin. A private exchange stays local.
export function reactionRoster(v,event,eyes=[]){
 const range=[0,1,2,3,4,5]
 if(!v||v.p<1||v.p===2)return []
 const group=[4,6,7,8].includes(v.p)
 const pool=group?[v.i,...(v.assembly||[])]:[v.i,...eyes.filter(i=>v.near?.includes(i))]
 const unique=x=>[...new Set(x.filter(i=>pool.includes(i)&&range.includes(i)))]
 if(event.kind==='final'&&(!v.end||v.p!==8))return []
 if(event.kind==='discovery'&&(v.room!==6||v.p!==3))return []
 if(event.pair){
  const [a,b]=event.pair
  if(a===b||!pool.includes(a)||!pool.includes(b))return []
  return unique(event.pair)
 }
 const seats=unique(event.kind==='discovery'?[v.i,1,3,2,4,5,0]:[0,1,3,2,4,5])
 const shift=event.kind==='discovery'?0:Math.abs(event.seed||0)%Math.max(1,seats.length)
 return seats.slice(shift).concat(seats.slice(0,shift))
}
