import http from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {networkInterfaces} from 'node:os'
import {service} from './game/service.mjs'
const data=new DatabaseSync('tellshade-local.db')
data.exec('CREATE TABLE IF NOT EXISTS suppers(code TEXT PRIMARY KEY,rev INTEGER,data TEXT,expires INTEGER)')
const db={prepare(sql){return {bind(...a){let p=data.prepare(sql);return{first:()=>p.get(...a),run:()=>({meta:p.run(...a)})}}}}}
const port=Number(process.env.PORT||8787)
http.createServer(async (req,res)=>{
 try{
 let path=new URL(req.url,'http://localhost').pathname
 if(path==='/api/room'&&req.method==='POST'){
 let t='';for await (let part of req){t+=part;if(t.length>2500)throw Error('Message too long')}
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store')
 res.end(JSON.stringify(await service(db,JSON.parse(t))));return}
 if(path==='/'){res.writeHead(302,{Location:'/manor/play.html'});res.end();return}
 if(!/^\/manor\/(?:kokoro\/)?[a-z0-9._-]+\.(html|js|woff|jpg|mp3|bin|json)$/.test(path)){res.writeHead(404);res.end();return}
 const types={bin:'application/octet-stream',json:'application/json',jpg:'image/jpeg',js:'application/javascript',woff:'font/woff',html:'text/html;charset=utf-8',mp3:'audio/mpeg'}
 let buf=readFileSync('public'+path)
 res.setHeader('Content-Length',buf.length);res.setHeader('Content-Type',types[path.split('.').pop()]);res.end(buf)
 }catch(e){res.writeHead(400);res.end(JSON.stringify({error:e.message}))}
}).listen(port,'0.0.0.0',()=>{try{for(let a of Object.values(networkInterfaces()).flat().filter(v=>v.family==='IPv4'))console.log('http://'+a.address+':'+port)}catch{console.log('http://127.0.0.1:'+port)}})
