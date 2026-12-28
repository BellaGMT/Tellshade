import {cartLimits} from './things.mjs'
export function planHouse(){
 // Coordinates are on the painted floor at the contact point between both shoes.
 // The horizon controls perspective. Walls, doors and furniture use the same units.
 const interiors=[null,
  {rear:518,horizon:256,base:'wood',windows:[[62,70,200,280,565],[770,223,254,183,518]],
   lamps:[[1645,472],[900,165],[185,442],[714,401],[1088,400]],prop:[1390,688,106,'wine'],
   walls:[[-160,0,339,610],[1462,0,1970,602],[510,543,1281,605]],
   mask:[574,'M533 448L556 438L570 485L578 479L615 459H660V439H677V459H707V414H717V459H762V438H775V459H846V438H857V459H875L866 437L887 425L898 407L910 425L937 436L924 459H958V438H970V459H1036V438H1049V459H1085V408H1091V459H1122V438H1138V459H1174L1220 479L1227 495L1240 441L1267 446L1244 517L1262 575H1235L1218 565H575L558 574H535L547 510Z']},
  {rear:635,horizon:294,base:'marble',windows:[[191,73,141,477,659]],lamps:[[888,182],[533,350],[1170,341],[1470,327]],
   prop:[409,741,125,'velvet'],walls:[[-180,0,197,782],[175,0,343,701],[485,0,640,655],[762,0,1136,651],[1124,0,1270,657],[1435,0,1960,718]],
   rug:[[800,630],[975,630],[1184,900],[547,900]]},
  {rear:578,horizon:290,base:'tile',windows:[[750,117,318,284,580]],lamps:[[906,111],[1220,350]],prop:[881,721,133,'china'],
   walls:[[-180,0,157,789],[149,0,323,724],[316,0,447,649],[1377,0,1960,634],[1550,0,1960,716]]},
  {rear:442,horizon:307,base:'wood',windows:[[774,103,352,218,433]],lamps:[[211,408],[1546,247],[64,144]],prop:[1188,682,123,'velvet'],
   walls:[[-165,0,254,511],[491,0,782,483],[1250,0,1608,471],[1650,0,1930,531]],
   rug:[[501,452],[1244,452],[1557,635],[181,635]]},
  {rear:612,horizon:286,base:'carpet',windows:[[777,178,292,244,603]],lamps:[[724,389],[900,116],[259,256],[1510,270]],prop:[1266,743,84,'books'],
   walls:[[-150,0,252,745],[579,0,1217,657],[1450,0,1960,733]]},
  {rear:556,horizon:294,base:'wood',windows:[[790,166,196,272,548]],lamps:[[218,199],[508,368],[896,119],[1362,350],[1471,212]],prop:[835,736,85,'books'],
   rug:[[380,567],[1401,567],[1677,695],[119,695]],
   walls:[[-150,0,260,636],[251,0,744,616],[1090,0,1460,594],[1432,0,1960,657]]}]
 interiors.push(
  {rear:610,horizon:298,base:'wood',windows:[[1010,24,310,415,590]],lamps:[[90,148],[631,76],[1740,204]],prop:[1221,734,89,'books'],walls:[[-200,0,660,683],[1490,0,1960,660]]},
  {rear:606,horizon:333,base:'tile',windows:[[517,270,272,270,573],[805,238,179,305,573],[1000,267,277,270,573]],lamps:[[898,125],[330,293],[1517,294]],prop:[693,725,135,'velvet'],walls:[[-200,0,240,727],[205,0,473,653],[1408,0,1620,659],[1578,0,2000,726]]},
  {rear:626,horizon:329,base:'carpet',windows:[[535,83,390,365,605]],lamps:[[363,223],[1139,208],[1522,127]],prop:[662,739,120,'velvet'],walls:[[-100,0,313,666],[1113,0,1382,666],[1359,0,2000,708]]})
 for(const q of interiors.slice(1)){
  const [x,y,w]=q.prop
  // Expand the wheelbase by a coat, shoe and turning clearance.
  // The rear wheels are skewed toward the vanishing point.
  const cart=q.prop[3]==='wine'||q.prop[3]==='china'
  const pad=cart?83:54,skew=(900-x)*.052
  q.solid=[x-w-pad+Math.min(0,skew),y-(cart?107:81),x+w+pad+Math.max(0,skew),y+(cart?52:32)]
  if(q.prop[3]==='wine')q.solid=cartLimits(x,y,w)
  q.walls.push(q.solid)
 }
 return interiors
}
export function floorRoutes(interiors,room,people=()=>[],player=()=>null,separation=()=>80){
 const cl=(v,l,h)=>Math.max(l,Math.min(h,v)),pi=Math.PI
 const inside=(x,y,[l,t,r,b])=>x>l&&x<r&&y>t&&y<b
 function free(x,y){
  const q=interiors[room()]
  return y>=q.rear&&y<=824&&!q.walls.some(box=>inside(x,y,box))
 }
 function project(x,y){
  const q=interiors[room()]
  y=cl(y,q.rear,824)
  if(free(x,y))return {x,y}
  let best={x,y:824},cost=Infinity
  for(let [l,t,r,b] of q.walls){
   for(let [u,v] of [[x,b+1],[x,t-1],[l-1,y],[r+1,y],[l-1,b+1],[r+1,b+1]]){
    if(u<96||u>1704||!free(u,v))continue
    let d=Math.hypot(u-x,(v-y)*1.45)
    if(d<cost){cost=d;best={x:u,y:v}}
   }
  }
  return best
 }
 function clearPath(a,b){
  return !interiors[room()].walls.some(([l,t,r,h])=>{
   let lo=0,hi=1
   for(const [p,v,min,max] of [[a.x,b.x-a.x,l,r],[a.y,b.y-a.y,t,h]]){
    if(Math.abs(v)<.00001){if(p<=min||p>=max)return false;continue}
    let x=(min-p)/v,y=(max-p)/v
    lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y))
   }
   return hi>lo+.00001
  })
 }
 // Shortest unobstructed path via the visible corners. Targets in solid
 // scenery resolve to a nearby standing position. Re-plan only at turns.
 function personalLane(a,b){
  for(const u of people())if(u!==player()){
   const dx=b.x-a.x,dy=2.38*(b.y-a.y),x=u.x-a.x,y=2.38*(u.y-a.y)
   const t=cl((x*dx+y*dy)/(dx*dx+dy*dy||1),0,1)
   if(t>0&&Math.hypot(x-t*dx,y-t*dy)<separation(player(),u)+3)return false
  }
  return true
 }
 function route(a,b,avoid=false){
  const pass=(v,w)=>clearPath(v,w)&&(!avoid||personalLane(v,w))
  if(pass(a,b))return [b]
  let nodes=[{x:a.x,y:a.y},b]
  for(let [l,t,r,h] of interiors[room()].walls)for(let x of [l-7,r+7])for(let y of [t-7,h+7]){
   if(x>=92&&x<=1708&&free(x,y))nodes.push({x,y})
  }
  if(avoid)for(const u of people())if(u!==player()){
   const radius=separation(player(),u)+22
   for(let k=0;k<12;k++){
    const x=u.x+radius*Math.sin(k*pi/6),y=u.y+radius*Math.cos(k*pi/6)/2.38
    if(x>=70&&x<=1730&&free(x,y))nodes.push({x,y})
   }
  }
  let dist=nodes.map(()=>Infinity),prev=[],seen=[]
  dist[0]=0
  for(;;){
   let i=-1
   for(let j=0;j<nodes.length;j++)if(!seen[j]&&dist[j]<(dist[i]??Infinity))i=j
   if(i<0)return avoid?null:[{x:a.x,y:778},{x:b.x,y:778},b]
   if(i===1)break
   seen[i]=true
   for(let j=0;j<nodes.length;j++){
    if(seen[j])continue
    let v=nodes[i],w=nodes[j],d=dist[i]+Math.hypot(v.x-w.x,(v.y-w.y)*1.84)
    if(d<dist[j]&&pass(v,w)){dist[j]=d;prev[j]=i}
   }
  }
  let path=[]
  for(let j=1;j;j=prev[j])path.unshift(nodes[j])
  return path
 }
 return {inside,free,project,clearPath,route,personalLane}
}
export function planWalk(g){
 const floors=planHouse(),cart=g.things?.cart
 if(cart)floors[1].walls[floors[1].walls.length-1]=cartLimits(cart.x,cart.y)
 return (r,xy,goal,pace,others=[])=>{
  // Dynamic obstacles only enter this route, never the shared room geometry.
  const buffer=others.filter(([x,y])=>Math.hypot(x-xy[0],(y-xy[1])*2)>118).map(([x,y])=>[x-79,y-40,x+79,y+40])
  const room={...floors[r],walls:[...floors[r].walls,...buffer]}
  const {project,route,clearPath}=floorRoutes({[r]:room},()=>r)
  let a=project(...xy),rot
  for(const b of route(a,project(...goal))){
   if(!clearPath(a,b))break
   const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy*1.8)
   if(!d)continue
   rot=Math.atan2(dx,dy*1.8)
   const u=Math.min(1,pace/d)
   a={x:a.x+u*dx,y:a.y+u*dy}
   pace-=d
   if(pace<=0)break
  }
  return [[a.x,a.y],rot]
 }
}
