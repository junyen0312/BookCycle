import w from './dist/server/index.js'
import assert from 'node:assert/strict'
let db=new Map(),env={BUCKET:{get:async k=>db.has(k)?{json:()=>JSON.parse(db.get(k)),body:db.get(k)}:null,put:async(k,v)=>db.set(k,v)}}
async function call(user,act='get',id,data,fail=false){
let r=await w.fetch(new Request('https://local/api',{method:'POST',headers:{'Content-Type':'application/json','oai-authenticated-user-id':user},body:JSON.stringify({act,id,data})}),env)
let x=await r.json();assert.equal(!!x.error,fail,x.error||act);return x}
for(let kind of ['Swap','Buy','Donate']){
let book=async user=>(await call(user,'list','',{title:'Test',author:'Test',city:'Penang',area:'George Town',venue:'Library',delivery:'Meet-up',condition:'Good',photos:[await call(user,'photo','','data:image/jpeg;base64,/9j/AAAA')],price:10,type:kind==='Donate'?'Donate':'Both'})).books[0].id
let id=await book('a'),data={kind,ids:[await book('b')],method:'Meet-up'}
await call('a','order',id,data,true)
let order=(await call('b','order',id,data)).orders[0]
if(kind!=='Buy')await call('a','accept',order.id)
await call('c','order',id,data,true)
await call('b','cancel',order.id)
order=(await call('b','order',id,data)).orders[0]
if(kind!=='Buy')await call('a','accept',order.id)
assert.equal((await call('a','confirm',order.id)).orders[0].status,'Reserved')
assert.equal((await call('b','confirm',order.id)).orders[0].status,'Completed')
await call('b','review',order.id,5)
await call('b','chat',id,{text:'hello'})
assert.equal((await call('c')).messages.length,0)
console.log(kind,'passed')}


let trial=await call('d','plan','',true)
assert.ok(trial.u.plus)
await call('d','plan','',false)
assert.equal((await call('d','profile','',{name:'Dee',goal:1,plus:true})).u.plus,false)
assert.equal((await call('d','plan','',true)).u.trialEnd,trial.u.trialEnd)
await call('d','fee','',0,true)
await call('d','order','0',{kind:'Buy',method:'Bogus'},true)
let target=(await call('a')).books.find(b=>b.owner===trial.me)
assert.equal(target,undefined)
console.log('Membership and authorization passed')