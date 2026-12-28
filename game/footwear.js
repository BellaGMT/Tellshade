// Indexes into the half-second takes in the local recording bank.
// The first pressure rise of each heel or sole is at the head of the take.
const shoes=[
 // heel mix, speed, weight, tone, left/right emphasis
 [.41,1.03,.91,6400,.06], [.94,1.14,.8,9100,.045],
 [.24,1.16,.69,3800,.12], [.08,.83,1.21,4600,.04],
 [.72,.96,.85,7100,.08], [.13,.91,1,2900,.1]
]
const lastTake=new Map()
function strikes(i,side,floor,force,emit){
 const [heel,rate,mass,hz,bias]=shoes[i]
 const level=mass*force*(.92+.13*Math.random())*(side<0?1-bias:1)
 const pitch=rate*(.97+Math.random()*.06+side*.013)
 function layer(group,volume,filter=hz,delay=0,speed=pitch){
  const k=i*100+group*2+(side>0?1:0),prev=lastTake.get(k)
  const n=prev===undefined?Math.floor(Math.random()*3):(prev+1+Math.floor(Math.random()*2))%3
  lastTake.set(k,n)
  emit(group+n*2+(side>0?1:0),level*volume,speed,filter,delay)
 }
 if(floor==='carpet'){
  layer(30,.43,1080+heel*680)
  layer(24,.26,1800,.018,pitch*.91)
 }else if(floor==='wood'){
  layer(0,.99-.87*heel)
  layer(6,.045+heel*.96,hz,.005)
  if(Math.random()<.08+.12*mass)emit(36+(side>0?1:0),level*.16,pitch*.93,2300,.058)
 }else{
  const stone=floor==='marble'
  layer(12,.86-.74*heel,stone?hz:hz*.67)
  layer(18,(.23+.89*heel)*(stone?1:.47),stone?hz*1.44:hz*.7)
 }
}
