import fs from 'node:fs'
import vm from 'node:vm'
import worker from './dist/server/index.js'
let elements={},document={documentElement:{style:{}},querySelector:s=>elements[s]??={showModal(){},close(){}}}
let context=vm.createContext({document,window:{},localStorage:{},setTimeout,clearTimeout,scrollTo(){},fetch:(p,opts)=>worker.fetch(new Request('https://local/api',{...opts,headers:{...opts.headers,'oai-authenticated-user-id':'test'}}),{BUCKET:{get:async()=>null}})})
vm.runInContext(fs.readFileSync('app.js','utf8'),context)
await new Promise(r=>setTimeout(r,50))
vm.runInContext("render();detail('0');checkout('0','Buy');start();profile();reading();filterMenu();community();settings();locationMenu();home('For swap')",context)
if(!elements.main.innerHTML.includes('Atomic Habits'))throw Error('missing card')
console.log('Render smoke passed')
const check=code=>{if(!vm.runInContext(code,context))throw Error(code)}
check("place(get('0')).includes('KL%20Sentral') && place(get('0')).includes('Brickfields')")
check("!place(get('0'),'Courier').includes('KL Sentral') && place(get('0'),'Courier').includes('Ships from')")
check("locationFields(get('2')).includes('SS15 LRT Station')")
check("home(); filters={area:'50470',delivery:'Courier'};matches().length===1&&matches()[0].id==='0'")
check("home('All books','sacc mall');matches()[0].city==='Shah Alam'")
console.log('Location checks passed')
check("membership();D.innerHTML.includes('RM9.90')&&D.innerHTML.includes('Unlimited')")
check("$('header').innerHTML.startsWith('<button class=\"membershipBar\"')&&!$('footer').innerHTML.includes('BookCycle Plus')")
check("S.u.plus=true;render();membership();D.innerHTML.includes('Switch to Free')&&$('header').innerHTML.includes('Manage plan')")
console.log('Membership checks passed')
