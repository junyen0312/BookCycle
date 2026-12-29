import worker from './dist/server/index.js'
import fs from 'node:fs'
import http from 'node:http'
import {createHash} from 'node:crypto'
const hash=x=>createHash('sha256').update(x).digest('hex')
fs.mkdirSync('.data',{recursive:true})
const file=k=>'.data/'+hash(k)
export const env={ADMIN_ID:hash('local').slice(0,32),BUCKET:{async get(k){if(!fs.existsSync(file(k)))return null;let body=fs.readFileSync(file(k));return {body,json:()=>JSON.parse(body),etag:hash(body)}},async put(k,v,opt){if(opt&&fs.existsSync(file(k))&&hash(fs.readFileSync(file(k)))!==opt.onlyIf.etagMatches)return null;fs.writeFileSync(file(k),v);return true}}}
http.createServer(async(req,res)=>{try{let chunks=[];for await(let chunk of req)chunks.push(chunk)
let headers=new Headers(req.headers);headers.set('oai-authenticated-user-id','local')
let r=await worker.fetch(new Request('http://127.0.0.1:4321'+req.url,{headers,method:req.method,body:chunks.length?Buffer.concat(chunks):undefined}),env);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch{res.writeHead(500);res.end()}}).listen(4321,'127.0.0.1',()=>console.log('http://127.0.0.1:4321'))
