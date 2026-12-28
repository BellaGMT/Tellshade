const el=id=>document.getElementById(id),A=el('app'),M=el('modal'),D=document,esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icons={eye:'M2 20Q20 -7 38 20Q20 47 2 20ZM13 20A7 7 0 1 0 27 20A7 7 0 1 0 13 20',map:'M3 9L15 4L26 9L37 4V31L26 36L15 31L3 36ZM15 4V31M26 9V36',moth:'M20 21Q-2 -13 4 15Q6 25 16 25Q4 33 13 35L20 24L27 35Q35 33 24 25Q34 25 36 15Q42 -13 20 21Z M20 21L15 7M20 21L25 7',sound:'M4 16H11L20 7V33L11 24H4ZM26 14Q32 20 26 26M31 8Q42 20 31 32',mute:'M4 16H11L20 7V33L11 24H4ZM26 15L36 25M26 25L36 15',book:'M6 5H31V35H6ZM13 5V35M18 14H26M18 20H24',quill:'M6 36L26 14M12 29Q8 8 35 5Q32 27 12 29',people:'M3 34Q3 21 14 21Q25 21 25 34ZM7 12A7 7 0 1 0 21 12A7 7 0 1 0 7 12M26 7Q36 12 26 19M28 22Q37 25 37 34',exit:'M7 34V6L25 3V34ZM17 19H18M30 34H36',close:'M8 8L32 32M32 8L8 32',feed:'M4 5H36V29H17L9 36V29H4ZM11 14H29M11 20H24'}
const svg=k=>icons[k]?'<svg aria-hidden="true" viewBox="0 0 40 40" fill="'+(k==='moth'?'currentColor':'none')+'" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.2"><path d="'+icons[k]+'"/></svg>':''
const btn=(k,label,cl='',ico='',off=false)=>'<button type="button" data-k="'+k+'" class="'+cl+'" '+(off?'disabled':'')+'>'+svg(ico)+label+'</button>'
const meta=t=>'<div class="meta">'+t+'</div>',note=t=>'<div class="note">'+t+'</div>',tile=(k,h,v,id='✦',off=false)=>btn(k,'<span class="seal" style="flex:none">'+id+'</span><span>'+h+'<small style="display:block">'+v+'</small></span>','tile','',off)
const storeKV=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('ts1-'+k));localStorage.setItem('ts1-'+k,JSON.stringify(v))}catch{}}
const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(20)),x=>x.toString(16).padStart(2,'0')).join('')
let page='home',mode='sleuth',seat=0,local=null,s=null,key='',tab='',guest=-1,focus=-1,question='',speaking=0,loading=false,lastNotice=0,toastTimer,draft={},saved=storeKV('session'),sound=storeKV('fx')??true,calm=storeKV('calm')??matchMedia('(prefers-reduced-motion: reduce)').matches
let testPair=0,ac,voice=new Audio('line.mp3'),musicOff=false
function toast(t){el('notice').textContent=t;el('notice').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el('notice').hidden=true,3900)}
/*AUDIO*/
function fx(kind){houseSound.play(kind,kind==='paper'?.64:1)}
let pointer=[.3,.03],surfaces=[]
D.addEventListener('pointermove',e=>pointer=[(e.clientX/innerWidth-.4)*1.55,(e.clientY/innerHeight-.4)*1.4])
const rain=el('rain'),rc=rain.getContext('2d')
function interviewMood(i){
 if(guest!==i||!question||s?.social?.call?.j===i)return s?.p===2?2:s?.p===8?1:s?.social?.actors?.[i]?.mood||0
 const line=plot[i]
 if(question===line.hard)return [7,13,7,10,4,8][i]
 if(question===line.offer)return [12,4,6,1,4,12][i]
 if(question===line.alibi)return [10,6,9,4,7,1][i]
 return 1
}
function animate(ms){
 if(director.frame(ms)){requestAnimationFrame(animate);return}
 houseSound.frame();screenplay.frame(ms);lens.frame();world.mapUpdate();if(casting.frame(ms)||audition.frame(ms)||rehearsal.frame(ms)){requestAnimationFrame(animate);return}if(world.visible()){world.draw(ms);requestAnimationFrame(animate);return}
 const t=calm?1:ms*.001
 if(rain.width!==innerWidth||rain.height!==innerHeight){rain.width=innerWidth;rain.height=innerHeight}
 rc.clearRect(0,0,rain.width,rain.height)
 if(!calm&&page==='home'){
 let home=page==='home';rc.strokeStyle=home?'#bce4e844':'#bce4e813';rc.beginPath()
 for(let i=0;i<(home?185:38);i++){let y=(i*136.3+(i*i*17)%201+t*(440+97*(i%4)))%(innerHeight+60),x=((i*1213.32+i*i*3.277-y*.21)%(innerWidth+200)+innerWidth+200)%(innerWidth+200)
 rc.moveTo(x,y);rc.lineTo(x+4,y-18)}rc.stroke()
 }
 for(let {cv,c,id} of surfaces){
  c.resetTransform();c.clearRect(0,0,cv.width,cv.height);c.scale(cv.width/400,cv.height/460)
  face(c,id,t,interviewMood(id),!calm&&houseSound.performing(id)&&houseSound.lips()&&focus===id,...pointer)
 }
 requestAnimationFrame(animate)
}
function attach(){houseSound.subtitle();screenplay.paint();surfaces=[...A.querySelectorAll('canvas[data-i]')].map(cv=>({cv,c:cv.getContext('2d'),id:+cv.dataset.i}))}
const drawing=(i,small=false)=>'<canvas class="'+(small?'':'art')+'" aria-label="'+roles[i][0]+'" data-i="'+i+'" width="'+(small?320:800)+'" height="'+(small?368:920)+'"></canvas>'
const sky=r=>el('sky').style.backgroundImage='url('+r+'.jpg)'
M.onclose=()=>{if(!M.open){if(el('rehearsal')||el('scriptBody')||el('castLine'))houseSound.stopSpeech();M.classList.remove('mapOpen');casting.leave();audition.leave();rehearsal.leave();M.style.maxWidth='';M.style.width='';M.innerHTML=''}}
function pop(title,body){
 M.classList.remove('mapOpen')
 M.innerHTML='<div class="row">'+meta(title)+btn('close','<span class="vis">Close</span>','plain small','close')+'</div>'+body
 if(!M.open)M.showModal();M.scrollTop=0
}
function head(label=''){
 return '<header>'+btn('menu','<span class="word">'+(page==='home'?'Blackwood Manor':'Tellshade')+'</span>','brand','moth')+'<div class="stretch"></div>'+label+'<div class="actions">'+btn('sound',sound?'Sound on':'Muted','plain small',sound?'sound':'mute')+btn('menu','Menu','small')+'</div></header>'
}
function setPage(p){
 page=p;M.close();tab='';guest=-1;question='';render()
}
/*WORLD*/
/*LISTEN*/
function render(){
 D.body.className=page==='home'?'title':world.visible()?'touring':page==='playing'&&s?.p===2?'dark':page;sky(s&&page==='playing'?s.room||1:0)
 let html='',foot='<footer>'+meta('England &nbsp; / &nbsp; November 1936')+btn('cinema','Between glances','plain small')+btn('supper:0','At supper','plain small')+btn('studyModel:glass','Object study','plain small','eye')+btn('help','How to play','plain small','book')+'</footer>'
 if(page==='home'){
 html=head()+'<section class="hero in"><div class="deco">Episode one</div><h1>Tellshade</h1><h2>The Last Supper at Blackwood Manor</h2><p>Six guests. One seat laid for Conscience.<br>By the second bell, your host will be dead.</p><div class="actions">'+btn('journey','Walk in as Inez','primary','quill')+btn('solo','Play solo')+btn('voiceSetup','Voice setup','plain small')+(offline?'':btn('host','Host a room','','people')+btn('join','Join','', 'exit'))+'</div>'+(saved?btn('resume','Resume as '+names[saved.i]+' · '+(parts[saved.p]||'Lobby')||'Resume','plain'):'')+'</section>'+foot
 }else if(page==='cast'){
 html=head()+'<section class="panel in">'+meta(mode==='join'?'Invitation':'The six guests')+'<h2>Choose your part</h2><div class="pickgrid">'+range.map(j=>btn('seat:'+j,drawing(j,true)+'<span>'+names[j]+'</span><small>'+roles[j][1]+'</small>','pick '+(j===seat?'active':''))).join('')+'</div><p style="margin-top:1em"><b>'+roles[seat][0]+'.</b> '+roles[seat][3]+'</p>'+
 (mode==='host'?'Invite up to five friends. Unclaimed seats become computer guests. Guilt is drawn when the host starts.':mode==='join'?'<label for="code">Room code</label><input id="code" maxlength="7" value="'+esc(draft.code)+'" placeholder="Seven characters" autocomplete="off" style="text-transform:uppercase">':'<div class="actions">'+['sleuth','random','murder'].map((k,z)=>btn('mode:'+k,['Investigate','Surprise me','Be the killer'][z],mode===k?'active':'')).join('')+'</div><small>'+({sleuth:'Five computer guests. One of them will kill Gideon.',random:'Fate chooses the murderer from all six guests.',murder:'Choose your escape, plant doubt and keep four votes off your name.'})[mode]+'</small>')+
 '<div class="actions">'+btn('deal',mode==='host'?'Open room':mode==='join'?'Take my seat':'Accept invitation','primary')+btn('home','Back','plain')+'</div></section>'+foot
 }else if(page==='lobby'){
 html=head()+'<section class="panel thin">'+meta('Your invitation code')+'<div class="row"><div class="code">'+s.code+'</div>'+btn('copy','Copy invite','small')+'</div><p>Friends with access can use Join and this code. Keep this window open. Do not share your private screen.</p>'+range.map(j=>'<div class="row"><span>'+roles[j][0]+'</span><small>'+(j===s.i?'You':s.humans.includes(j)?'Seated':'Open')+'</small></div>').join('')+'<hr>'+(s.host===s.i?btn('start','Begin with '+s.humans.length+' human '+(s.humans.length===1?'guest':'guests'),'primary')+'<p class="dim">Empty seats will be filled by computer guests.</p>':'Waiting for the host to begin…')+'</section>'+foot
 }else html=world.visible()?world.sceneHtml():play()
 A.innerHTML=html;attach();world.onScene()
}
function act(label,inner=''){
 return '<div class="actions">'+btn('next',s.ready.includes(s.i)?'Waiting · '+s.ready.length+'/'+s.humans.length:label,'primary','',''+(s.ready.includes(s.i)?'x':''))+inner+'</div>'
}
const paper=(name,line,body)=>'<article class="paper">'+meta(name)+'<h3>'+line+'</h3>'+body+'</article>'
function brief(){
 let r=roles[s.i]
 return meta('Sealed for your eyes only')+'<h2>'+r[0]+'</h2><div class="note"><b>'+(s.killer?'You are the murderer':'You are innocent')+'</b>\n'+(s.killer?'Fewer than four votes against you and you escape. '+r[8]:'Convince four guests, including yourself, to name the killer.')+'</div><h4>Your secret</h4><p>'+r[4]+'</p><h4>Your private ending</h4><p>'+r[7]+'</p>'+((s.i===0||s.i===3)?note('Signed favor · '+(s.signed?'secured':'still needed')):'')
}
const seen=id=>s.docs.find(x=>x.id===id)
function docRows(ds){
 return '<div class="stack">'+ds.map(x=>tile('read:'+x.id,x.n,x.id in s.pins?'Public · '+names[s.pins[x.id]]:'Private copy · '+rooms[x.r],x.id)).join('')+'</div>'
}
function roomAir(){
 if(s.room===6&&s.p>=3)return 'Rain picks at the leaded glass. A book stands alone on the desk.'
 if(s.room===1&&s.things?.glass?.slot!=='surface')return 'A spare place is laid for Conscience.'
 return air[s.room]
}
function inspect(id){lens.open(lens.copied(id))}
function notebook(){
 if(!M.open&&world.handNote()){
  let here=s
  setTimeout(()=>{if(!M.open&&s?.code===here.code&&s?.p===here.p)journal.show('Now')},1660)
 }else journal.show('Now')
}
let encounterNumber=0,spokenPortrait=null
function stage(id,line){
 focus=id;return '<div class="stage">'+drawing(id)+'<article class="caption">'+meta(roles[id][1]+(s.i===id?'   /   You':s.humans.includes(id)?'   /   Player':''))+'<h2>'+roles[id][0]+'</h2><p data-utterance="'+esc(line||roles[id][2])+'">'+esc(line||roles[id][2])+'</p></article></div>'
}
function play(){
 const p=s.p,i=s.i,r=roles[i],q=p===3||p===5
 let body='',id=i,line='',lead=meta(hours[p]+' &nbsp; / &nbsp; '+parts[p]),who=p===2?(s.killer?routes:['Listen','Watch','Protect']):[]
 if(!tab)tab=q?'search':p===1?'people':'hear'
 if(p===0){body=brief()+act('Enter the dining room',btn('invite','Open the envelope','plain small'));line=r[2]}
 else if(p===2){
 body=lead+btn('floorplan','Last sightings','small','map')+'<h2>The lamps go out.</h2><p>'+ (s.killer?'Gideon has his hand on the bell. You bring the bookend down. The screen has locked behind you. Which return do you take?':(s.tableSound===false?'': 'A glass rolls along the table. ')+'Someone brushes past you in the dark. You have time for one thing.')+'</p><div class="stack">'+who.map((x,j)=>tile('black:'+x,x,(s.killer?['Hear your own cut. Listeners can place the bright chime.','A muffled sound. Watchers may see the ink.']:['Listen for a return chime.','Watch the pantry blotter for a change.','Save a copy of '+names[(i+1)%6]+'’s private document.'])[j],j+1,s.ready.includes(i))).join('')+'</div>'+(s.ready.includes(i)?note('Choice sealed. Waiting for the others.'):'')
 line='There is a click. Then three seconds in which nobody breathes.'
 }else if(p===7){body=ballot();line='Four names in agreement will be enough.'}
 else if(p===8){id=s.end.k;body=ending();line=plot[id].last}
 else{
 let other=guest>=0&&s.near.includes(guest)
 if(other){id=guest;line=question||s.social?.actors?.[id]?.greeting||plot[id].before}
 else if(p===1){id=i===1?4:1;line=plot[id].before}
 else if(p===4||p===6){const statement=s.feed.find(f=>f.p===p&&f.from>=0&&f.to===-1&&!s.humans.includes(f.from)&&!f.t.startsWith('Pinned'));id=statement?.from??i;line=statement?.t||roles[i][2]}
 else if(p===3)line=s.heard
 else line=roomAir()
 let intro={1:'Twenty years ago the Orison sank. Gideon is auctioning the ledger. One name on the memorial still signs for six pounds a month. The bridge is gone. Nobody can leave.',3:'Gideon is dead. A brass bookend is missing from the desk. Two bells rang, and the exit trays both hold a slip.',4:s.twist!==null?s.hearing||turns[s.twist]?.[1]:'',5:'The guests return to the dining room. You have two new searches.',6:s.twist!==null?turns[s.twist]?.[2]:''}
 if(p===3&&!s.social?.actors[i]?.news)intro[3]='The lights are back. You heard the bell in the library.'
 const tabs=q?[['search','Search'],['people','Guests'],['map','Move']]:p===1?[['people','Guests'],['hear','Toast']]:[['hear','Testimony'],['people','Guests'],['board','Evidence']]
 body=lead+'<h2>'+(other?names[id]:p===4?turns[s.twist][0]:q?rooms[s.room]:p===1?'A place for Conscience':'Last call')+'</h2>'+
 (!other?'<p>'+(q&&s.room!==(p===3?6:1)?roomAir():intro[p])+'</p>':'')+
 '<div class="tabs">'+tabs.map(([t,title])=>btn('tab:'+t,title,t===tab?'active':'plain')).join('')+'</div>'
 if(other)body+=conversation(id)
 else if(tab==='search')body+=searchRoom()
 else if(tab==='map')body+=map()
 else if(tab==='people')body+=people()
 else if(tab==='board')body+=board()
 else if(p===1)body+=(s.room===1?'<div class="hostLine"><canvas id="hostToast" width="640" height="400"></canvas><b>Gideon</b><p data-utterance="I invited each of you because I trust your discretion.">I invited each of you because I trust your discretion.</p></div>':'')+btn('feed','Conversation log','small plain','feed')+'<p>'+r[5]+'</p>'+btn('read:'+personal[i],'Read your private paper')
 else body+=hear()
 body+=act(['',guest>=0||tab!=='hear'?'Join the toast':'Raise a glass','','Call first hearing','Open second inquiry','Return to supper','Proceed to ballot'][p],q?btn('guide','House fittings','plain small'):'')
 }
 if(s.social?.call&&!(callMode&&guest===s.social.call.j&&s.social.call.id===answering))body=invitation()+body
 return head((world.touring?btn('floor','Back to mansion','small','exit'):'')+'<span class="meta mobilehide">'+(local?'Solo':s.code)+' &nbsp; / &nbsp; '+roles[i][0]+'</span>')+'<section class="play">'+stage(id,line)+'<article class="box in">'+body+'</article></section><footer><div class="meta mobilehide">'+(p===8?'The morning edition':rooms[s.room]+' &nbsp; / &nbsp; '+hours[p])+'</div><div class="actions">'+btn('notes','Notebook '+s.docs.length,'small','book')+btn('board','Board '+Object.keys(s.pins).length,'small','quill')+btn('feed','Log'+(s.feed.length>lastNotice?' •':''),'small','feed')+'</div></footer>'
}
function people(){
 const visibleGuests=world.touring?s.near.filter(world.observed):s.near
 return '<div class="stack">'+(visibleGuests.length?visibleGuests.map(j=>tile('guest:'+j,roles[j][0],roles[j][1]+(s.humans.includes(j)?' · Player':''),names[j][0])).join(''):'<p>You’re alone. Try another room.</p>')+'</div>'
}
function map(){return btn('floorplan','Open the floor plan','primary','map')}
function searchRoom(){
 return '<div class="row"><b>'+(2-s.used)+' searches left</b>'+btn('tab:map','Change rooms','small','exit')+'</div><div class="stack">'+Object.keys(sheets).filter(x=>sheets[x][0]===s.room).map(x=>{
 let locked=s.p===3&&'TR'.includes(x)
 return tile((seen(x)?'read:':'take:')+x,sheets[x][1],seen(x)?'Review copy':locked?'Opens after the hearing':'Inspect · one search',x,locked||!seen(x)&&s.used>=2)
 }).join('')+(s.room===6?btn('bell','Test the desk bell · free')+btn('studio','Visit Inez’s library · animation study'):s.room===5?btn('guide','Read the diagram · free'):'')+'</div>'
}
function conversation(j){
 if(callMode&&s.social?.call?.j===j&&s.social.call.id===answering)return replyPanel(s.social.call)
 let h=s.humans.includes(j),g=plot[j]
 return writing(j,false)+(question?btn('again','Hear again','small plain','sound'):'')+'<div class="stack">'+
 (h?btn('direct:'+j,'Send a private note')+btn('inviteTalk:'+j,'Ask to speak privately')+
 (s.social?.relationships[j]?.paper?note(s.social.relationships[j].paper==='kept'?'You agreed to keep your papers private.':'The agreement was broken.'):btn('ally:'+j,'Offer a pact of discretion'))+
 (s.p>=3?btn('askAlibi:'+j,'Ask for an alibi')+range.filter(k=>k!==j&&k!==s.i&&s.social?.relationships[k]?.claim).map(k=>btn('confirm:'+j+':'+k,'Check '+names[k]+'’s account')).join(''):'')+
 (s.p===3&&s.social?.actors[s.i]?.news&&!s.social.actors[j]?.news?btn('tellDeath:'+j,'Tell them about Gideon'):''):btn('ask:answer',g.question)+btn('ask:'+(s.p===1?'offer':'alibi'),s.p===1?'What would you trade?':[4,6].includes(s.p)?'Ask for an alibi before the table':'Where were you?')+(s.p===3&&!s.social?.actors[j]?.news?(s.social?.actors[s.i]?.news?btn('ask:inform','Tell them about Gideon'):''):s.p>=3?btn('ask:hard','What are you leaving out?')+btn('challenge:'+j,'Ask about a document')+btn('ask:evidence','Ask for evidence')+btn('ask:offer','Propose a trade')+btn('ask:comfort','Do you need a moment?')+btn('ask:press','I think you’re holding back'):'')+btn('ask:place','Ask about this room')+btn('askWho','Ask about another guest')+(s.social?.actors?.[j]?.prior?btn('ask:clarify','Go over that again'):''))+
 btn('show:'+j,'Show a document privately')+((s.i===0&&j===5||s.i===3&&j===0)&&!h&&!s.signed?btn('ask:favor',s.i===0?'Request signed release':'Ask for signed correction'):'')+
 ((s.i===5&&j===0||s.i===0&&j===3)?btn('sign:'+j,j===0?'Sign source release':'Sign press correction'):'')+'</div>'+btn('tab:people','All guests','plain')
}
function board(){let pins=s.docs.filter(x=>x.id in s.pins);return pins.length?docRows(pins):note('No public records yet. Inspect a record, then pin it to show both sides to everyone.')}
function messages(){return screenplay.feed()}
function hear(){
 return (s.p===6?'<div class="actions">'+btn('recovery','Request a private copy','primary')+'</div>':'')+'<div class="actions">'+btn('pitch',s.pitched?'Theory shared':'Make your case','','',s.pitched)+btn('feed','Review statements')+'</div>'+messages()
}
function choices(){return '<select id="target"><option value="-1">Abstain</option>'+range.filter(j=>j!==s.i).map(j=>'<option value="'+j+'">'+roles[j][0]+'</option>').join('')+'</select>'}
function ballot(){
 return meta('Secret ballot')+'<h2>Who killed Gideon?</h2>'+(s.ready.includes(s.i)?note('Your vote is sealed. Waiting for '+(s.humans.length-s.ready.length)+' more.'):'<label>Name a guest. Four votes convict.</label>'+choices()+'<label for="door">Which exit?</label><select id="door"><option>Unsure</option><option>Gallery</option><option>Pantry</option></select><label>Attach up to four records to support your theory</label>'+s.docs.map(x=>'<label><input type="checkbox" class="proof" value="'+x.id+'"> '+x.id+' · '+x.n+'</label>').join('')+'<hr><label><input type="checkbox" id="publish"> Print the survivor’s full address.</label><small>Four votes publish it. If P or N is on the public board, it has already gone to press.</small><div class="actions">'+btn('vote','Seal my ballot','primary')+'</div>')
}
function ending(){
 const e=s.end,k=e.k,caught=e.winner===k,leak=e.leaked||e.print>=4,won=s.killer?!caught:caught
 return meta('Daybreak   /   '+(won?'You won the verdict':'You lost the verdict'))+(e.proof[s.i]?'<h4>You solved the murder</h4>':'')+(e.winner===s.i&&k!==s.i?note('You were innocent. '+e.tally[s.i]+' votes went against you.'+(e.proof[s.i]?' Your reconstruction was right. The table didn’t believe you.':'')):e.winner!==s.i&&k!==s.i?note('You escaped conviction. '+e.tally[s.i]+' voted against you.'):'')+'<h2>'+(caught?names[k]+' caught':e.winner<0?'A divided house':names[e.winner]+' wrongly accused')+'</h2><p>The murderer was <b>'+roles[k][0]+'</b>. '+(caught?'The fourth voice was enough.':'The killer boarded the morning train.')+'</p><div class="tally">'+names.map((n,j)=>'<span>'+n+' '+e.tally[j]+'</span>').join('')+'</div>'+paper('Reconstruction','Two bells, one visitor','At 10:35 both trays held test slips. At 10:47 the carbon caught <b>'+seen('C').val+'</b>. The roll recorded the desk, then <b>'+e.door+'</b>. That tray held <b>'+seen(e.door[0]).val+'</b>. Only '+names[k]+' wore that pair.<p>'+plot[k].last+'</p>')+(e.proof[s.i]?note('Reconstructed · Your private chain of evidence was correct.'):'')+btn('floorplan','Replay the night','primary','map')+btn('memory','Read the torn ticket · November 1916')+'<h3>Your private ending</h3>'+meta(e.ok[s.i]?'Promise kept':'Promise broken')+'<p>'+(e.ok[s.i]?(s.i===5&&leak?'The signatures were safe until the ballot. Nell keeps a key that no longer fits.':plot[s.i].win):(s.i===5&&!leak?'The house keeps quiet, but Nell leaves without the pair of accounts she needs.':plot[s.i].loss))+'</p><h3>The morning edition</h3><p>'+(leak?(e.leaked?'The address was already on the public board. ':'Four or more guests voted to print the address. ')+'A reporter knocks at an empty cottage. On the table, two cups have been washed and put away.':'The Gazette leaves a blank line where the address should be. On the platform, a mother buys two copies and slips one into her shoe.')+'</p>'+note(turns[s.twist][3])+'<div class="actions">'+btn('home','Return to title','primary')+btn('notes','Read the evidence')+'</div>'
}
function guide(atDesk=false){
 const facts=['The library screen admits one person per cycle. A sealed cuff leaves its crest on the entry carbon.','The exit punch drops a clipping in the tray at that door. The cut is either a hole or a notch. The cuff stays sealed.','A separate spindle at the piano logs the bell circuit. The desk and the two returns have distinct signals.','10:35 pm. Both returns tested. Trays left in place.']
 if(atDesk)for(let f of facts)journal.add('Observation',f)
 pop('Blackwood & Co.   /   Installation notes',paper('Staff copy','The library screen',facts.map(f=>'<p>'+f+'</p>').join(''))+btn('close','Close'))
}
function help(){
 pop('A first evening','<h2>How to play</h2><p>Walk in as Inez to enter the story instantly. Use the floor or WASD. Tap a guest or a furnishing to approach. Look around offers the same options in a list. E picks the nearest point. Use M for your floor plan. Choose a room to walk there. Faded guests mark your last sighting. At a side door you can listen, peek, knock or enter. Movement cancels a route and stands you up. Choose Join the toast when ready. Eavesdrop near a pair and press L for the conversation log. Choose Compare on two statements to read them together.</p><p>Start with Investigate to play against five computer guests. Ask questions at supper, then choose a focus when the lights go out. As the killer, choose your exit instead.</p><p>Spend two searches in each inquiry. Use Move to follow the doors. A private Show can earn a record in return. A pin shares both sides forever. Your notebook holds your goal and your discoveries. A record on the board counts as a copy for everyone.</p><p>During the hearings, make a case for a suspect. At last call you can request private copies from the archive. Evidence and your pitch influence the computer votes. Four correct votes convict. An optional proof earns a separate distinction.</p><p>In a room, everyone must advance to change scenes. Use Talk for table chat. A private note goes only to the selected guest. Keep screen and room code private.</p><small>Contains an off-screen death, financial pressure and family violence in testimony. Text play is sufficient. Close this panel or leave whenever you wish.</small>')
}
function feed(j=-1){screenplay.show(j)}
function menu(){
 pop('Tellshade','<h2>House rules</h2><div class="stack">'+btn('untimed',storeKV('untimed')?'Automatic silence off':'Take unlimited time to answer')+'<details><summary>Developer settings</summary>'+btn('casting','The Casting Room')+'</details>'+btn('voiceSetup','Voice setup','plain small')+btn('cinema','Between glances','plain small')+btn('supper:0','At supper','plain small')+btn('studyModel:glass','Object study','plain small','eye')+btn('help','How to play')+(page==='playing'?btn('recap','Story recap')+btn('hint','Optional hint'):'')+btn('castStudy:1','Cast rehearsal')+btn('studio','Visit Inez’s library')+btn('audio','Audio settings & sound check')+btn('motion',calm?'Enable motion':'Reduce motion')+(s&&page==='playing'?btn('brief','View my private brief')+btn('notes','Open notebook'):'')+
 (s&&!local&&s.host===s.i?s.offline.filter(x=>x!==s.i).map(x=>btn('auto:'+x,'Replace absent '+names[x]+' with a computer guest')).join(''):'')+
 btn('home','Return to title')+'</div><p class="dim">One current game is remembered on this device. A new deal replaces that shortcut. Network rooms expire after 24 hours of inactivity. Use fictional names and messages.</p>')
}
function receive(v,fresh=false){
 const change=fresh||s?.p!==v.p
 world.updateClock(v)
 if(change){world.reset()}
 s=v;journal.scan(v);saved={i:s.i,p:s.p,code:s.code,key,local}
 storeKV('session',saved)
 if(change){
  callMode=false;guest=-1;tab=question='';M.close();page=s.p<0?'lobby':'playing';lastNotice=0
  if(s.p===3){if(!s.social?.actors[s.i]?.news)toast('A bell rings in the library.');fx('bell');setTimeout(()=>{if(s?.p===3)houseSound.play('bell',s.heard?.includes('bright')?.92:.46)},1020)}
  speaking=performance.now()+1500
  window.scrollTo(0,0)
 }else if(guest>=0&&!s.near?.includes(guest)){houseSound.stopSpeech();guest=-1;question=''}
 render()
 voiceDesk.prepareScene(v)
 if(change){
  director.phase(v,fresh)
  if(v.p===8&&!director.active)houseSound.say(v.end.k,plot[v.end.k].last)
 }
 if(change&&s.p===3&&s.room===6&&!world.visible()&&fresh)pop('10:48 pm   /   The library','<h2>One bell too many</h2><p>When the light returns, Gideon lies beneath the desk. The book is still upright. Its brass support is gone.</p>'+note('Your memory\n'+s.heard)+'<p>The bell has stopped.</p>'+btn('close','Begin the inquiry','primary'))
}
let pollController,requestId=0
async function request(a,fresh=false){
 if(loading&&a.type!=='poll'&&pollController)pollController.abort()
 else if(loading)return false
 const requestNumber=++requestId
 loading=true
 pollController=a.type==='poll'&&!fresh?new AbortController():null
 const old=s
 try{
  if(world.visible()&&[1,3,5].includes(s?.p)){
   a.view=world.bearings();a.seated=world.observing();a.heardTurn=world.heardTurn();a.desk=world.byDesk();if(a.type==='meet')a.speaker=a.j
  }
  a.p=s?.p;a.key=key;a.code??=s?.code;a.idem=secret()
  let v
  if(local){
   if(world.visible()&&[1,3,5].includes(s?.p))world.footprints(local)
   let nextState=structuredClone(local)
   if(a.type!=='open')apply(nextState,key,a)
   nextState.savedAt=Date.now();nextState.seq++;v=view(nextState,key);local=nextState
  }else{
   const resp=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a),signal:pollController?AbortSignal.any([pollController.signal,AbortSignal.timeout(12500)]):AbortSignal.timeout(12500)})
   v=await resp.json();if(requestNumber!==requestId)return false
   if(v.error)throw Error(v.error)
  }
  if(!fresh&&a.type==='poll'&&(page==='home'||page==='cast'||v.seq===old?.seq&&String(old.offline)===String(v.offline)&&String(v.route)===String(old.route)&&String(v.echo)===String(old.echo)))return false
  if(a.type==='ask'){spokenPortrait=null;question=v.feed.at(-1).t;speaking=performance.now()+2400}
  if(!fresh)director.shared(old,v)
  if(a.type==='poll'&&v.p===old?.p&&local&&world.visible()){saved={i:v.i,p:v.p,code:v.code,key,local};storeKV('session',saved)}
  if(!fresh&&v.p===old?.p&&(a.type==='place'||a.type==='perch'||a.type==='object'||a.type==='threshold'||a.type==='poll'&&world.visible())){
   world.updateClock(v);s=v
   if(v.social?.chat?.line?.words)voiceDesk.warm(v.social.chat.line.voice,v.social.chat.line.words)
   if(a.type!=='poll'){saved={i:s.i,p:s.p,code:s.code,key,local};storeKV('session',saved)}
   if(a.type==='poll'){journal.scan(v);if(v.feed.length>old.feed.length)toast('New testimony · open Log')}
   return true
  }
  if(a.type==='move'){world.panel=false;tab='search';guest=-1;question=''}
  if(!fresh&&a.type==='poll'&&v.p===old?.p&&D.activeElement?.id==='ownLine'&&v.near.includes(guest)){
   s=v;journal.scan(v);world.updateClock(v);return true
  }
  if(!fresh&&a.type==='poll'&&v.p===old?.p&&v.feed.length>lastNotice)toast('New testimony · open Log')
  if(!fresh&&a.type==='poll'&&M.open&&old?.p===v.p){if(el('scriptBody'))journal.scan(v);return false}
  if(!fresh&&a.type==='poll'&&v.p===7&&old?.p===7&&!v.ready.includes(v.i)){s=v;return true}
  receive(v,fresh)
  return true
 }catch(e){if(fresh||a.type!=='poll')toast(e.message||'Connection lost. Try again.');return false}finally{if(requestNumber===requestId){loading=false;pollController=null}}
}
async function doIt(k){
 let [cmd,x,y]=k.split(':'),j=Number(x)
 if(cmd==='untimed'){storeKV('untimed',!storeKV('untimed'));idleReply=0;if(M.open)menu();else render();return}
 if(page==='playing'&&s?.social?.call&&['floor','next','black','advance','confirmed','case','ask','guest','tab','move','look','stairs','ready','vote','floorplan','interact'].includes(cmd)){
  faceQuestion();return
 }
 if(['home','floor','guest','move','ask','castStudy','voices','line','casting','voiceSetup','resume'].includes(cmd))houseSound.stopSpeech()
 if(cmd==='casting'){casting.open();return}
 if(cmd==='voiceSetup'){casting.setup();return}
 if(audition.command(cmd,x,y))return
 if(director.command(cmd,x)||director.active)return
 if(['answerCall','inviteTalk','ally','askAlibi','confirm','tellDeath','reply','askWho','interrupt','joinPair'].includes(cmd)){await interviewCommand(cmd,x,y);return}
 if(cmd==='writeLine'){await writeLine();return}
 if(cmd==='ask'&&x==='other')M.close()
 if(cmd==='floor'||cmd==='guest'||cmd==='tab')callMode=false
 if(cmd==='supper'||cmd==='speakAct'){rehearsal.preview(j,cmd==='speakAct');return}
 if(cmd==='tempo'){rehearsal.tempo();return}
 if(cmd==='studyModel')rehearsal.leave()
 if(cmd==='history'&&s?.p===8){world.historyAction(x);return}
 if(screenplay.cue(cmd,x))return
 if(lens.action(cmd,x))return
 if(cmd==='effect'||cmd==='giveItem'){await world.touch(y,cmd==='effect'?x:'give',j);return}
 if(cmd==='reverseWalk'){world.reverseCrossing();return}
 if(cmd==='pauseWalk'){world.crossingHold();return}
 if(cmd==='plan'){world.planAction(x,+y);return}
 if(cmd==='latch'){await world.operate(x,+y);return}
 if(cmd==='cancelTrip'){M.close();world.cancel();return}
 if(cmd==='stairs'){world.headFor('stairs:'+j);return}
 if(cmd!=='sound'&&cmd!=='bell'&&cmd!=='surface')fx('paper')
 journal.cue(cmd,x);if(cmd==='close'){M.classList.remove('mapOpen');M.close()}
 if(cmd==='journey'&&!loading){
  mode='sleuth';seat=0;key=secret();local=room('SOLO',key,0)
  apply(local,key,{type:'start',mode});apply(local,key,{type:'ready',p:0});await request({type:'open'},true);return
 }
 if(cmd==='case'){
  if(s.p===1){journal.add('Event','Gideon offered the Orison ledger for sale at supper.',-1,'',1,1);world.openCase('hear');if(!screenplay.toastScene()&&s.room===1)houseSound.say(6,'I invited each of you because I trust your discretion.',.94)}
  else if(s.used<2)pop('Gather the guests','<h3>End this inquiry?</h3><p>You have '+(2-s.used)+' searches left. Unused searches expire at the hearing.</p><div class="actions">'+btn('close','Keep exploring','primary')+btn('advance','Call hearing')+'</div>')
  else await doIt('next')
  return
 }
 if(cmd==='advance'){M.close();await doIt('confirmed')}
 if(cmd==='floor'){world.returnFloor();return}
 if(cmd==='skipScene'){world.skip();return}
 if(cmd==='way'){M.close();world.headFor('exit:'+j);return}
 if(cmd==='look'){world.list();return}
 if(cmd==='seek'){M.close();world.headFor(k.slice(5));return}
 if(cmd==='floorplan'){world.mapRoom();return}
 if(cmd==='help')help()
 if(cmd==='sound'){houseSound.toggle();render();if(M.open)houseSound.panel()}
 if(cmd==='audio')houseSound.panel()
 if(cmd==='surface'){
  if(!sound)houseSound.toggle()
  houseSound.activate()
  const floor=x,token=++testPair
  for(let n=0;n<3;n++)setTimeout(()=>{if(M.open&&token===testPair)houseSound.foot(s?.i||0,n%2?-1:1,floor,.51)},110+n*410)
  return
 }
 if(cmd==='checkBell'){if(!sound)houseSound.toggle();else{houseSound.activate();fx('bell')}render();houseSound.panel()}
 if(cmd==='memory'&&s?.p===8)pop('The quay   /   14 November 1916',paper('One adult. Children free.','A passenger changes her mind.','<p>At the ticket window a mother spots the man she fled on the upper deck. Nell hands back the fare. The woman asks for the two halves of her ticket. One goes in her shoe. The other she slips inside the coat of the child asleep against her shoulder.</p><p>When the ferry goes down, a tick in the ledger becomes a death. Nell lets it stand. The man will read the memorial like everybody else.</p>')+'<h3>Under the pasted heading</h3><p>Gideon took a book of condolences and pasted the words <i>Payment received</i> over the signatures. His mill cottages cost precisely what the bereaved never got.</p><p>In the morning Nell finds half a ticket in the empty glass at the seventh place.</p>'+btn('close','Return to daybreak','primary'))
 if(cmd==='invite')pop('Blackwood Manor   /   by hand',paper('A card edged in black','For '+roles[s.i][0],'<p>Do put on the enclosed cuff. I shall be seeing each of you in the library, one at a time. My little machine will know you even in the dark.</p><p>In 1916, the Orison went down with a list of names. At supper I shall offer you the extraordinary privilege of buying one back.</p><p>Until this evening,<br>Gideon Blackwood</p>')+'<p>The envelope has been opened and resealed. A sentence in a different hand runs down the seam.</p>'+note(roles[s.i][5])+btn('close','Keep it to yourself','primary'))
 if(cmd==='menu')menu()
 if(cmd==='motion'){calm=!calm;storeKV('calm',calm);menu()}
 if(cmd==='home'){world.reset();requestId++;pollController?.abort();pollController=null;loading=false;s=null;local=null;voice.pause();setPage('home')}
 if(cmd==='solo'||cmd==='host'||cmd==='join'){mode=cmd==='solo'?'sleuth':cmd;seat=0;setPage('cast')}
 if(cmd==='mode'){mode=x;render()}
 if(cmd==='seat'){seat=j;render()}
 if(cmd==='deal'&&!loading){
  key=secret()
  if(mode==='join'||mode==='host'){local=null;await request({type:mode==='join'?'join':'create',code:el('code')?.value.toUpperCase().trim(),j:seat},true)}
  else{local=room('SOLO',key,seat);await request({type:'start',mode},true)}
 }
 if(cmd==='resume'&&!loading){local=saved.local;key=saved.key;if(local)resumeHouse(local);await request({type:local?'open':'poll',code:saved.code},true)}
 if(cmd==='copy'){try{await navigator.clipboard.writeText('Tellshade · '+location.origin+' · Join with '+s.code);toast('Copied invitation')}catch{toast('Use room code '+s.code)}}
 if(cmd==='start')await request({type:'start'})
 if(cmd==='next'&&s.p===1&&world.touring&&(guest>=0||tab!=='hear')){await doIt('case');return}
 if(cmd==='next'&&[3,5].includes(s.p)&&s.used<2&&!s.ready.includes(s.i)){await doIt('case');return}
 if(cmd==='next'||cmd==='black'||cmd==='confirmed'){
  if(world.atlasOpen())M.close()
  houseSound.stopSpeech()
  if(s.p===1)houseSound.play('storm',.42)
  await request({type:'ready',choice:x})
 }
 if(cmd==='tab'&&x==='map'){world.mapRoom();return}
 if(cmd==='tab'){houseSound.stopSpeech();guest=-1;question='';tab=x;render();if(x==='hear'&&s.p===1)screenplay.toastScene()}
 if(cmd==='notes')notebook()
 if(cmd==='feed')feed()
 if(cmd==='guide')guide()
 if(cmd==='brief')pop('My role',brief()+'<p>'+roles[s.i][5]+'</p>')
 if(cmd==='recovery')pop('Last call','<h3>House archive</h3><p>You may request private copies here until the ballot.</p>'+ (Object.keys(sheets).filter(x=>!seen(x)).sort((a,b)=>sheets[a][0]-sheets[b][0]).map(x=>tile('take:'+x,sheets[x][1],rooms[sheets[x][0]],x)).join('')||'You have all the papers.'))
 if(cmd==='board')pop('Public evidence',board())
 if(cmd==='pitch')pop('At the table','<h3>Whom do you suspect?</h3>'+choices()+'<label for="why">Make your case</label><input id="why" maxlength="140" placeholder="What did you notice?"><div class="actions">'+btn('say','Address the table','primary')+'</div><small>One statement each hearing. Other guests can weigh published evidence.</small>')
 if(cmd==='say'){let target=+el('target').value;if(target<0)return toast('Name a guest first.');const text=el('why').value;M.close();await request({type:'pitch',j:target,text})}
 if(cmd==='guest'){
  if(!s.humans.includes(j)&&!(await request({type:'meet',j})))return
  world.openCase('people',j)
 }
 if(cmd==='again'&&guest>=0)houseSound.say(guest,question||s.social?.actors?.[guest]?.greeting||plot[guest].before,1)
 if(cmd==='ask'&&await request({type:'ask',j:guest,q:x,id:y})){
  if(y&&sheets[y])journal.add('Question','Asked '+names[guest]+' about '+sheets[y][1]+'.',s.i)
  spokenPortrait=journal.entries().findLast(r=>r.sig==='f-'+s.feed.at(-1).uid)
  const speaker=guest,answer=question
  const reply=()=>houseSound.say(speaker,answer,1)
  if(x!=='hard'||!director.challenge(speaker,reply))reply()
 }
 if(cmd==='challenge'){
  const shared=s.docs.filter(q=>s.shown.includes(s.i+':'+j+':'+q.id))
  pop('In private','<h3>Ask '+names[j]+' about a paper</h3>'+(shared.length?shared.map(q=>tile('press:'+q.id,q.n,'Ask about this copy',q.id)).join(''):'<p>You haven’t shown this guest any papers.</p>')+btn('show:'+j,'Show a document privately'))
 }
 if(cmd==='press'){M.close();await doIt('ask:hard:'+x)}
 if(cmd==='direct')feed(j)
 if(cmd==='send'){if(await request({type:'chat',j,text:el('text').value}))feed(j)}
 if(cmd==='sign'||cmd==='auto'){if(await request({type:cmd,j})){M.close();toast(cmd==='auto'?'Seat replaced.':'Signed.')}}
 if(cmd==='move'){if(!world.visible())world.returnFloor();world.startTrip(j)}
 if(cmd==='take'){if(await request({type:'take',id:x}))inspect(x)}
 if(cmd==='read')inspect(x)
 if(cmd==='pin'){if(await request({type:'pin',id:x})){M.close();toast('Published to everyone.')}}
 if(cmd==='show')pop('Private exchange','<h3>Show '+names[j]+' a copy</h3><p>Only this guest receives the copy. They can publish it later.</p>'+s.docs.map(q=>tile('transfer:'+j+':'+q.id,q.n,'Private copy',q.id,s.shown.includes(s.i+':'+j+':'+q.id))).join(''))
 if(cmd==='transfer'){let n=s.docs.length;if(await request({type:'show',j,id:y})){M.close();toast(s.docs.length>n?'Trade accepted. Check your notebook.':'Shared privately.')}}
 if(cmd==='castStudy'){rehearsal.open(j);return}
 if(cmd==='cue'){rehearsal.cue(x);return}
 if(cmd==='studio'){
  pop('Inez Rios / Animation study','<iframe id="rehearsal" title="Inez in the library" style="border:0;width:100%;height:74dvh"></iframe>')
  M.style.maxWidth='96vw';M.style.width='1250px';const study=el('rehearsal')
  study.onload=()=>study.contentWindow.bindDirector?.({
   play:()=>{houseSound.activate();houseSound.say(0,'Funny. You heard the second bell. I only rang it once.')},
   playing:()=>houseSound.performing(0),shape:houseSound.shape,time:houseSound.elapsed,duration:houseSound.duration,stop:houseSound.stopSpeech})
  study.src='inez.html'
 }
 if(cmd==='bell'){journal.add('Observation','One press of the desk bell. One note.');fx('bell');pop('Free observation','<h2>One press. One note.</h2><p>The brass button rises slowly. The sound dies away.</p>'+btn('line','Hear Inez','primary','sound'))}
 if(cmd==='line'){houseSound.stopSpeech();if(!sound)houseSound.toggle();houseSound.activate();render();houseSound.say(0,'Funny. You heard the second bell. I only rang it once.');pop('Inez Rios','<blockquote>“Funny. You heard the second bell. I only rang it once.”</blockquote><small>Inez rang it at the demonstration before supper.</small>')}
 if(cmd==='vote'){let proof=[...D.querySelectorAll('.proof:checked')].map(x=>x.value);if(proof.length>4)return toast('Choose up to four records.');await request({type:'ready',j:+el('target').value,choice:el('door').value,proof,print:el('publish').checked})}
}
D.addEventListener('input',e=>{if(e.target.id==='code')draft.code=e.target.value;if(e.target.id==='notes')storeKV(key+'-notes',e.target.value)})
D.addEventListener('click',e=>{let b=e.target.closest('button[data-k]');if(b&&!b.disabled)doIt(b.dataset.k).catch(e=>toast(e.message))})
function refreshRoom(){if(s&&!loading&&(!local||world.visible()&&world.touring&&!M.open&&!director.active)&&s.p<8&&['lobby','playing'].includes(page))request({type:'poll'})}
setInterval(refreshRoom,1300)
D.addEventListener('visibilitychange',()=>{if(!D.hidden)refreshRoom()})
render();requestAnimationFrame(animate)

if(location.hash==='#casting')casting.open()
if(!offline&&'serviceWorker' in navigator)navigator.serviceWorker.register('voice-sw.js',{scope:'./'}).catch(()=>{})
