import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu']})
try{
 const p=await b.newPage({viewport:{width:1152,height:720}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))})
 await p.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);let t=1;window.requestAnimationFrame=fn=>raf(()=>fn(t+=84))})
 await p.context().setOffline(true)
 await p.goto(pathToFileURL('Sector Zero.html').toString())
 await p.click('#start')
 await p.keyboard.down('KeyW')
 await p.waitForFunction(()=>document.querySelector('#lap').textContent==='LAP 02',{},{timeout:50000})
 await p.waitForFunction(()=>document.querySelector('#delta').textContent!=='')
 console.log(await p.evaluate(()=>[document.querySelector('#delta').textContent,document.querySelector('#best').textContent,JSON.parse(localStorage.getItem('sz.guided.v1.trace')).trace.length]))
 await p.screenshot({path:'/tmp/szpb.jpg'})
 await p.reload();await p.click('#start');await p.waitForSelector('#count');assert.notEqual(await p.textContent('#best'),'–:––.–––')
 assert.equal(errors.length,0);console.log('PASS')
}finally{await b.close()}
