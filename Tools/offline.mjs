import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({headless:true,channel:'chrome',args:['--ignore-gpu-blocklist','--enable-gpu']})
try{
 const p=await b.newPage({viewport:{width:1536,height:864}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))})
 p.on('request',r=>{if(r.url().startsWith('http'))errors.push('Remote request '+r.url())})
 await p.context().setOffline(true)
 await p.goto(pathToFileURL('Sector Zero.html').toString())
 await p.waitForSelector('#home',{timeout:15000})
 await p.waitForTimeout(700)
 await p.screenshot({path:'Preview/Launch.jpg',quality:94})
 await p.click('#assist')
 await p.click('#quality')
 await p.click('#sound')
 await p.keyboard.press('Enter')
 await p.keyboard.down('ArrowUp')
 await p.waitForFunction(()=>+document.getElementById('speed').textContent>110)
 console.log(await p.evaluate(()=>['mode '+document.body.dataset.mode,document.getElementById('speed').textContent,document.getElementById('running').textContent]))
 await p.keyboard.press('Escape');await p.click('#quit')
 await p.setViewportSize({width:390,height:844})
 await p.waitForTimeout(250);await p.screenshot({path:'/tmp/szmobile.jpg'})
 console.log('errors:',errors);assert.equal(errors.length,0)
}finally{await b.close()}
