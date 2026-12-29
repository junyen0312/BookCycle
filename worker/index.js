const seed=()=>['Atomic Habits|James Clear|25|Both|Self-development','The Psychology of Money|Morgan Housel|20|Sell|Business','The Midnight Library|Matt Haig|0|Swap|Fiction','Ikigai|Héctor García & Francesc Miralles|18|Both|Self-development','It Ends with Us|Colleen Hoover|0|Donate|Romance','Deep Work|Cal Newport|9|Sell|Business','Dune|Frank Herbert|0|Swap|Fantasy','The Alchemist|Paulo Coelho|8|Both|Fiction','Educated|Tara Westover|0|Donate|Non-fiction'].map((s,i)=>{
let [title,author,price,type,genre]=s.split('|');return {id:String(i),title,author,price:+price,type,genre,owner:'demo'+i,name:['Aina','Marcus','Mei','Amir','Sara'][i%5],city:['Kuala Lumpur','Petaling Jaya','Subang Jaya','Shah Alam','Kuala Lumpur','Penang','Johor Bahru','Petaling Jaya','Kuala Lumpur'][i],condition:['Like New','Very Good','Good'][i%3],lang:'English',delivery:'Meet-up',photos:[],demo:true,status:'Available'}})
const fail=m=>{throw Error(m)}
export default {async fetch(req,env){
const url=new URL(req.url),p=url.pathname,db=env.BUCKET
if(images[p])return new Response(Uint8Array.from(atob(images[p]),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/jpeg','Cache-Control':'public,max-age=86400'}})
if(p=='/')return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8'}})
if(Number(req.headers.get('content-length'))>3200000)return Response.json({error:'Upload too large'},{status:413})
const uid=req.headers.get('oai-authenticated-user-id')
if(!uid)return new Response('Sign in first',{status:401})
const me=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(uid)))).slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('')
if(p.startsWith('/photo/')){let v=await db.get(p);return new Response(v?.body,{status:v?200:404,headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff'}})}
if(p!='/api'||req.method!='POST'||req.headers.get('Content-Type')!='application/json'||(req.headers.get('origin')&&req.headers.get('origin')!==url.origin))return new Response('',{status:403})
try{
let {act,id='',data}=await req.json()
if(act!=='photo'&&JSON.stringify(data??'').length>18000)fail('Please shorten your entry')
if(typeof id!=='string'||id.length>50)fail('Invalid identifier')
let obj=await db.get('market-v1'),s=obj?await obj.json():{books:seed(),users:{},orders:[],messages:[],reports:[],posts:[],fee:8},u=s.users[me]??={name:'Reader '+me.slice(0,4),saved:[],reading:[],goal:3,points:0},b=s.books.find(x=>x.id===id),o=s.orders.find(x=>x.id===id),uuid=()=>crypto.randomUUID(),own=x=>x?.owner===me,free=x=>x?.status==='Available',items=x=>x.ids.map(i=>s.books.find(t=>t.id===i)),admin=env.ADMIN_ID===me,party=x=>[x.from,x.to].includes(me)

const plus=x=>!!x?.trialEnd&&x.trialEnd>Date.now()&&!x.paused
u.plus=plus(u)
function closeOffers(ids){for(let t of s.orders)if(t.status==='Pending'&&t.ids.some(i=>ids.includes(i)))t.status='Cancelled'}
if(act==='plan'){
 if(data===true&&!u.trialEnd)u.trialEnd=Date.now()+30*86400000
 if(data===true&&Date.now()>=u.trialEnd)fail('The preview period has ended.')
 u.paused=data!==true;u.plus=plus(u)
}else if(act==='seen')u.seen=Date.now()
else if(act==='block'){
 if(!/^[a-f0-9]{32}$/.test(id)||id===me)fail('Invalid reader')
 u.blocked??=[];u.blocked=u.blocked.includes(id)?u.blocked.filter(v=>v!==id):[...u.blocked,id]
}
else if(act==='photo'){
if(!/^data:image\/jpeg;base64,\/9j\//.test(data)||data.length>3000000)fail('Choose a smaller JPEG')
let key='/photo/'+me+'/'+uuid();await db.put(key,Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0)));return Response.json(key)}
else if(act==='list'){
let keys='title author isbn publisher year edition genre lang description condition defects type want city area venue postcode windowText delivery'.split(' ')
let clean={photos:data.photos,price:data.price}
for(let k of keys){if(data[k]!=null&&typeof data[k]!=='string')fail('Invalid field');clean[k]=(data[k]||'').trim().slice(0,k==='description'?1500:160)}
data=clean
if(!['Meet-up','Self-collection','Courier','Meet-up or courier'].includes(data.delivery)||!data.area||(data.delivery!=='Courier'&&!data.venue))fail('Check the area and public meeting point')
if(!['Like New','Very Good','Good','Fair','Poor'].includes(data.condition))fail('Invalid condition')

if(id&&(!own(b)||!free(b)))fail('Listing unavailable')
if(!Array.isArray(data.photos)||data.photos.some(x=>typeof x!=='string')||!data.title?.trim()||!data.author?.trim()||!data.city||!data.condition||!data.photos?.length||data.photos.length>8||data.photos.some(x=>!x.startsWith('/photo/'+me+'/'))||!['Both','Sell','Swap','Donate'].includes(data.type))fail('Check your book details and photos')
for(let key of data.photos)if(!/^\/photo\/[a-f0-9]{32}\/[a-f0-9-]{36}$/.test(key)||!(await (db.head?db.head(key):db.get(key))))fail('Photo missing. Upload it again.')
if(!id&&!u.plus&&s.books.filter(x=>own(x)&&free(x)).length>=10)fail('Free limit reached')
let price=['Sell','Both'].includes(data.type)?Number(data.price):0
if(!Number.isFinite(price)||price<0||price>100000||Math.abs(price*100-Math.round(price*100))>0.00001||(!price&&['Sell','Both'].includes(data.type)))fail('Enter a positive price')
for(let k of ['area','venue','postcode','windowText']){if(data[k]!=null&&(typeof data[k]!=='string'||data[k].length>90))fail('Check location details')}
if(data.postcode&&!/^[0-9]{5}$/.test(data.postcode))fail('Use a five-digit area postcode')
if(data.delivery==='Courier'){data.venue='';data.windowText=''}
let book={...data,id:id||uuid(),owner:me,name:u.name,status:'Available',demo:false,price}
if(id){closeOffers([id]);Object.assign(b,book)}else s.books.unshift(book)
if(!u.listed){u.points+=10;u.listed=true}
}else if(act==='delete'&&own(b)&&free(b)){closeOffers([id]);s.books.splice(s.books.indexOf(b),1)}
else if(act==='save'&&b)u.saved=u.saved.includes(id)?u.saved.filter(i=>i!==id):[...u.saved,id]
else if(act==='profile'){if(!data.name?.trim()||!Number.isInteger(+data.goal)||+data.goal<1||+data.goal>10000)fail('Check name and monthly goal');u.name=data.name.trim().slice(0,45);u.goal=+data.goal;for(let x of s.books.filter(own))x.name=u.name}
else if(act==='read')u.reading.unshift({...data,id:uuid(),date:Date.now()})
else if(act==='post')s.posts.unshift({name:u.name,text:String(data).slice(0,600)})
else if(act==='report')s.reports.push({id,data,me})
else if(act==='fee'&&admin&&+data>=0&&+data<=100)s.fee=+data
else if(act==='chat'&&b){
let to=own(b)?data.to:b.owner;if(!/^(demo[0-9]|[a-f0-9]{32})$/.test(to)||!data.text.trim())fail('Enter a message')
if(u.blocked?.includes(to)||s.users[to]?.blocked?.includes(me)||own(b)&&!s.messages.some(m=>m.id===id&&m.from===to&&m.to===me))fail('Conversation unavailable')
s.messages.unshift({id,from:me,to,name:u.name,text:data.text.slice(0,900),date:Date.now()})}
else if(act==='order'){
if(!free(b)||own(b)||!({Buy:['Both','Sell'],Swap:['Swap','Both'],Donate:['Donate']}[data.kind]||[]).includes(b.type))fail('Unavailable')
if(!(b.delivery==='Meet-up or courier'?['Meet-up','Courier']:[b.delivery]).includes(data.method))fail('Select an available exchange method')
if(s.users[b.owner]?.blocked?.includes(me)||u.blocked?.includes(b.owner))fail('Unavailable')
if(s.orders.some(t=>t.from===me&&t.ids[0]===id&&t.status==='Pending'))fail('Request already sent. Check your orders.')
let offer=s.books.filter(x=>data.kind==='Swap'&&data.ids.includes(x.id)&&own(x)&&free(x)&&['Swap','Both'].includes(x.type))
if(data.kind==='Swap'&&!offer.length)fail('Select an available swap listing')
let order={id:uuid(),ids:[id,...offer.map(x=>x.id)],title:[b,...offer].map(x=>x.title).join(' ⇄ '),from:me,to:b.owner,kind:data.kind,status:'Pending',method:data.method,price:data.kind==='Buy'?b.price:0,fee:plus(s.users[b.owner])?5:s.fee,confirmed:[],date:Date.now(),demo:b.demo}
if(b.demo||data.kind==='Buy'){order.status='Reserved';closeOffers(order.ids);items(order).forEach(x=>x.status='Reserved')}
s.orders.unshift(order)
}else if(o&&party(o)){
let a=items(o)
if(act==='accept'&&o.to===me&&o.status==='Pending'&&a.every(free)){o.status='Reserved';closeOffers(o.ids);a.forEach(x=>x.status='Reserved')}
else if(act==='cancel'&&['Reserved','Pending'].includes(o.status)){if(o.status==='Reserved')a.forEach(x=>x.status='Available');o.status='Cancelled'}
else if(act==='confirm'&&o.status==='Reserved'){
if(!o.confirmed.includes(me))o.confirmed.push(me)
if(o.demo||o.confirmed.length===2){o.status='Completed';a.forEach(x=>x.status=o.demo&&!x.demo?'Available':({Buy:'Sold',Swap:'Swapped',Donate:'Donated'})[o.kind]);if(!o.demo){s.users[o.to].points+=({Buy:20,Swap:30,Donate:40})[o.kind];if(o.kind==='Swap')s.users[o.from].points+=30}}}
else if(act==='review'&&o.status==='Completed'&&+data>=1&&+data<=5){o.ratings??={};if(!o.ratings[me]&&!o.demo)u.points+=5;o.ratings[me]=+data}
else fail('Request unavailable')
}else if(act!=='get')fail('Refresh and try again')
if(act!=='get'&&!await db.put('market-v1',JSON.stringify(s),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}}))fail('Another change was saved. Refresh and retry.')
const ratings={}
for(let order of s.orders)if(!order.demo)for(let [r,v] of Object.entries(order.ratings||{})){let who=r===order.from?order.to:order.from;(ratings[who]??=[]).push(v)}
let books=s.books.map(b=>{let a=ratings[b.owner]||[];return {...b,pro:plus(s.users[b.owner]),rating:a.length?(a.reduce((n,v)=>n+v,0)/a.length).toFixed(1)+' ('+a.length+')':''}})
return Response.json({me,u,books,orders:s.orders.filter(party),messages:s.messages.filter(party),posts:s.posts,fee:s.fee,impact:s.orders.filter(x=>!x.demo&&x.status==='Completed').reduce((n,x)=>n+x.ids.length,0),admin:admin?{reports:s.reports,users:Object.keys(s.users).length,orders:s.orders}:null})
}catch(e){return Response.json({error:e.message},{status:400})}
}}

