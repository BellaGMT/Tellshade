// A diary only indexes events and documents already disclosed to this seat.
const journal=(()=>{
 let log=[],owner='',flags=[],view='Now',cursor=0,pair=[],stamp='',last=0
 function save(){storeKV(key+'-casebook',{log,flags,pair})}
 function add(kind,text,by=-1,code='',stage=s.p,room=s.room){
  if(!text||!s||s.p<0)return
  const sig=[kind,by,stage,text,code].join('|')
  if(log.some(q=>q.sig===sig))return
  log.push({kind,text,by,code,stage,room,sig});save()
 }
 function scan(v){
  if(v.p<0)return
  if(owner!==key){
   owner=key;const cached=storeKV(key+'-casebook')||{}
   log=cached.log||[];flags=cached.flags||[];pair=cached.pair||[];view='Now';cursor=0;stamp=''
  }
  const beats=[
   'Each guest wears a sealed cuff. Gideon promised a private interview.',
   'The bridge washed away. Six guests gathered at Blackwood Manor.',
   v.tableSound===false?'The lamps failed.':'The lamps failed. A glass rolled across the table.',
   'Gideon was found dead beneath the library desk. The brass bookend was missing. Two bells rang.',
   v.twist!==null?v.hearing||turns[v.twist]?.[1]:'',
   'The guests returned to the dining room for a second inquiry.',
   v.twist!==null?turns[v.twist]?.[2]:'',
   'The guests received separate ballots for the accused and the newspaper.',
   'Daybreak. The house has given its verdict.'
  ]
  for(let i=0;i<=v.p;i++)if(i!==3||v.p>3||v.social?.actors[v.i]?.news)add('Event',beats[i],-1,'',i,i===3?6:1)
  if(v.heard)add('Memory',v.heard,-1,'',2,1)
  screenplay.ingest(v)
  if(v.p<8)for(let q of v.docs)if(!log.some(e=>e.code===q.id))add('Record',q.n,-1,q.id,v.p,q.r)
  if(v.i===0||v.i===5)add('Encounter','Nell sent a ledger page to Inez.',-1,'',0,0)
  if(v.i===2||v.i===5)add('Encounter','Ada passed money to Nell.',-1,'',0,0)
  if(v.i===1||v.i===4)add('Encounter','Vera and Luc arranged a meeting.',-1,'',0,0)
  if(v.signed)add('Promise',v.i===0?'Nell signed your source release.':'Inez signed the correction.')
  if(stamp!==v.p){cursor=v.p;stamp=v.p;last=Date.now()}
 }
 function objective(){
  if(s.ready.includes(s.i))return 'Waiting for the other guests.'
  if(s.p===1)return 'Explore or join the toast when ready.'
  if([3,5].includes(s.p))return s.used<2?'Look around or speak to a guest.':'Talk, trade or call the hearing.'
  return ['Open your invitation.','','Choose one action in the dark.','','Hear the guests or make your case.','','Review the evening or go to ballot.','Cast your vote in private.','Read the morning edition.'][s.p]
 }
 function hint(n){
  const p=s.p
  const hints=[
   'Look around lists what you can approach. The map shows the connecting doors.' ,
   'You can stay near a conversation without joining it. Check the time and the speaker in your notebook later.',
   'Mark two entries to read them together. What could each person have noticed from where they stood?']
  if(p===2)return ['You can only choose once.','Your own experience goes into your notebook.','Different guests may have different memories of the same moment.'][n]
  if(p>=3){
   hints[0]=p===7?'You can review the notebook until you seal your ballot.':p===6?'Use the archive for another look before you vote.':p===4?'You can question guests at the table or hear their statements again.':'Look around is free. You choose when to spend a search.'
   hints[1]='What did you witness yourself? What do you know only from someone else?'
   hints[2]='Try reading one account twice. First picture the events in order, then ask what the speaker stood to lose.'
  }
  return hints[n]||objective()
 }
 function links(){
  return '<p>Guests and their own words</p>'+range.map(i=>{
   let words=log.filter(q=>q.by===i&&!['Published','Shared'].includes(q.kind))
   return '<details><summary>'+roles[i][0]+' · '+roles[i][1]+'</summary>'+words.map(row).join('')+(words.length?'':note('No statements recorded.'))+'</details>'
  }).join('')+'<h4>Encounters</h4>'+log.filter(q=>q.kind==='Encounter').map(row).join('')+note('Keep your own connections in Compare.')
 }
 function savedLinks(){
  return pair.map(([a,b,label],n)=>'<article class="entry"><b>'+esc(label)+'</b><p>'+[a,b].map(i=>esc((names[log[i].by]||log[i].kind)+' · '+log[i].text)).join('<br>')+'</p>'+btn('review:'+n,'Reopen','small')+btn('unlink:'+n,'Remove','plain small')+'</article>').join('')
 }
 function row(q){
  const n=log.indexOf(q),who=q.by>=0?(names[q.by]||'Gideon')+'  ·  ':'',star=flags.includes(n)
  let heading=who+q.kind+(q.room?' · '+rooms[q.room]:'')
  const doc=q.code&&seen(q.code)
  let actions=btn('mark:'+n,star?'Marked':'Mark',star?'small active':'small plain')
  if(q.code)actions+=btn('read:'+q.code,'Open','small')
  if(q.script)actions+=btn('logReturn:'+n,'In log','small')
  if(q.script&&q.voice!==undefined)actions+=btn('listenLine:'+n,'Replay','small','sound')
  if(!q.script&&q.by>=0&&['Statement','Private','Conversation','Overheard','Scene'].includes(q.kind)&&!s.humans.includes(q.by))actions+=btn('replay:'+n,'Hear','small','sound')
  return '<section class="entry" id="note'+n+'">'+meta((q.clock||hours[q.stage])+'  /  '+heading)+'<p>'+esc(q.text)+'</p>'+(q.note?'<div class="marginal">'+esc(q.note)+'</div>':'')+(doc&&view==='Compare'?'<p>'+esc(doc.t)+'</p>'+(doc.val?'<pre>'+esc(doc.val)+'</pre>':'')+'<p>'+esc(doc.b)+'</p>':'')+'<div>'+actions+'</div></section>'
 }
 function section(){
  const p=s.p
  if(view==='Now'){
   let current=log.filter(q=>q.kind==='Event').at(-1)
   return '<h3>'+objective()+'</h3><p>'+esc(current?.text)+'</p><div class="actions">'+btn('hint','A hint','small')+btn('brief','My secret','small')+btn('recap','Recap','small')+'</div>'+note(plot[s.i].want)+
   '<h4>Recent discoveries</h4>'+log.slice(-3).reverse().map(row).join('')+'<label for="notes">My own theory</label><textarea rows="3" id="notes" placeholder="What are they protecting?">'+esc(storeKV(key+'-notes')||'')+'</textarea>'
  }
  if(view==='Clues')return btn('effects','My belongings','small')+'<div class="stack">'+lens.sketches()+'</div><p>Open a record to read both sides. Only you can see private copies.</p>'+docRows(s.docs)+'<div class="actions">'+btn('guide','House fittings','small')+btn('board','Public records','small')+'</div>'
  if(view==='People')return links()
  if(view==='Timeline'){
   const cur=log.filter(q=>q.stage===cursor)
   return '<p>Select a moment to see what you knew then. Mark two entries to compare them.</p><div class="times">'+parts.slice(0,p+1).map((k,j)=>btn('moment:'+j,'<span>'+hours[j]+'<br>'+k+'</span>',j===cursor?'small active':'small')).join('')+'</div><h4>'+parts[cursor]+'</h4>'+cur.map(row).join('')
  }
  if(view==='Compare'){
   return '<p>Mark any two entries in the timeline or conversations. Adding a third replaces the oldest.</p>'+'<div class="spread">'+flags.map(n=>log[n]).filter(Boolean).map(row).join('')+'</div>'+(flags.length===2?'<label for="linkName">My connection</label><input id="linkName" maxlength="140" placeholder="What do I make of this?">'+btn('connect','Save connection','small'):'')+savedLinks()+(!flags.length?btn('page:Timeline','Select an entry','primary'):'')+'<label for="notes">My own theory</label><textarea id="notes" rows="3">'+esc(storeKV(key+'-notes')||'')+'</textarea>'
  }
  return log.filter(e=>e.by>=0||e.kind==='Memory').reverse().map(row).join('')||note('Conversations will appear here as you hear them.')
 }
 function show(k){
  if(k==='Talk')return screenplay.show()
  view=k||'Now'
  pop(names[s.i]+'   /   Private notebook','<div class="folio">'+['Now','Clues','Timeline','People','Talk','Compare'].map(z=>btn('page:'+z,z,z===view?'small active':'small')).join('')+'</div>'+section())
 }
 function cue(cmd,x){
  if(cmd==='page')show(x)
  if(cmd==='connect'&&flags.length===2){pair.push([...flags,el('linkName').value.trim()||'My connection']);flags=[];save();show('Compare')}
  if(cmd==='unlink'){pair.splice(+x,1);save();show('Compare')}
  if(cmd==='review'&&pair[+x]){flags=pair[+x].slice(0,2);save();show('Compare')}
  if(cmd==='hint'){
   const n=Number(x)||0
   pop('Optional hint   /   '+(n+1)+' of 3','<h3>'+objective()+'</h3><p>'+hint(n)+'</p><div class="actions">'+btn('close','Back to play','primary')+(n<2?btn('hint:'+(n+1),'Another hint','small'):'')+btn('notes','Notebook','small')+'</div>')
  }
  if(cmd==='recap')pop('The story so far','<h3>'+objective()+'</h3>'+log.filter(q=>['Event','Memory'].includes(q.kind)).map(q=>'<p><b>'+hours[q.stage]+'</b> &nbsp; '+esc(q.text)+'</p>').join('')+btn('page:Timeline','Explore timeline'))
  if(cmd==='moment'){cursor=+x;show('Timeline')}
  if(cmd==='mark'){let n=+x;flags=flags.includes(n)?flags.filter(z=>z!==n):[...flags,n].slice(-2);save();show(flags.length===2?'Compare':view)}
  if(cmd==='replay'&&log[+x]){let q=log[+x];houseSound.say(q.by,q.text,1)}
 }
 function toggle(n){flags=flags.includes(n)?flags.filter(z=>z!==n):[...flags,n].slice(-2);save()}
 function jump(n){cursor=log[n].stage;show('Timeline');el('note'+n)?.scrollIntoView?.({block:'center'});el('note'+n)?.classList.add('atEntry')}
 return {objective,add,scan,show,cue,entries:()=>log,selected:n=>flags.includes(n),toggle,pairReady:()=>flags.length===2,save,jump}
})()
