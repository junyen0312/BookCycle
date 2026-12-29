import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8')
for(let d of ['dist/server','dist/.openai'])fs.mkdirSync(d,{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js', 'const html='+JSON.stringify(read('index.html').replace('/*CSS*/',()=>read('style.css')).replace('/*JS*/',()=>read('app.js')))+',images='+JSON.stringify(Object.fromEntries(['1774','1254'].map(x=>['/'+x+'.jpg',fs.readFileSync(x+'.jpg').toString('base64')])) )+';\n'+read('worker/index.js'))
