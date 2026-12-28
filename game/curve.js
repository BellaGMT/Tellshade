function curve(wav,text,rate=24000){
 const letters=text.toLowerCase().replace(/[^a-z]/g,'')||'a'
 const samples=[],step=Math.round(.04*rate)
 let peak=.001,total=0
 for(let j=0;j<wav.length;j+=step){
  let s=0,z=0;for(let i=j;i<Math.min(wav.length,j+step);i++){s+=wav[i]*wav[i];if(wav[i]*wav[i-1]<0)z++}
  const x=Math.sqrt(s/step);peak=Math.max(peak,x);samples.push([x,z])
 }
 for(const [x] of samples)if(x>peak*.035)total++
 let n=0,mask='',syllables='',env=''
 for(const [x,z] of samples){
  const open=x>peak*.035
  const l=letters[Math.floor(n/Math.max(1,total)*letters.length)]
  const key=!open?'-':z>140?'F':/[mbp]/.test(l)&&x<peak*.26?'B':/[ouw]/.test(l)?'O':/[eiy]/.test(l)?'E':x>peak*.3?'A':'C'
  if(open)n++
  mask+=open?'1':'0';syllables+=key;env+=Math.min(9,Math.round(13*Math.sqrt(x/peak)))
 }
 return ['',wav.length/rate,mask,syllables,env]
}
