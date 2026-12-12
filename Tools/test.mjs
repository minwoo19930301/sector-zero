import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling']})
const p=await browser.newPage({viewport:{width:1440,height:900}}),errs=[]
const wait=fn=>p.waitForFunction(fn,null,{timeout:25000})
p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,240))})
p.on('pageerror',e=>errs.push(e.message))
try{
 await p.goto('http://127.0.0.1:8764/?inspect')
 await wait(()=>window.inspectGame?.mode==='menu')
 await p.click('#start')
 await p.keyboard.down('w')
 await wait(()=>document.querySelectorAll('#count i.lit').length>=4)
 await wait(()=>inspectGame.drive.speed>12)
 await p.keyboard.down('a');await p.waitForTimeout(320);await p.keyboard.up('a')
 let a=await p.evaluate(()=>[inspectGame.drive.steer,inspectGame.drive.offset,inspectGame.drive.speed]);console.log('steer',a);assert(a[1]<2)
 await p.keyboard.up('w');await p.keyboard.down('s')
 await wait(()=>inspectGame.drive.speed<2);await p.keyboard.up('s')
 await p.keyboard.press('c');await p.keyboard.press('c')
 await p.keyboard.press('Escape')
 assert(await p.evaluate(()=>inspectGame.view===2&&inspectGame.mode==='pause'))
 await p.click('#resume');await p.keyboard.press('r')
 await p.keyboard.down('ArrowUp');await wait(()=>inspectGame.mode==='race')
 let peak=0;let start=Date.now()
 for(let i=0;i<24;i++){
  await p.waitForTimeout(4500)
  const {lap,s,v,g,fps,invalid}=await p.evaluate(()=>{const {drive,world}=inspectGame;return {lap:drive.lap,s:Math.round(drive.d),v:Math.round(drive.speed*3.6),g:drive.gear,fps:world.frame,invalid:drive.invalid}})
  peak=Math.max(v,peak);console.log(i,lap,s,v,g,fps,invalid)
  if(i===3||i===10||i===14)await p.keyboard.press('c')
  if(lap>1)break
 }
 const stats=await p.evaluate(()=>[inspectGame.drive.lap,inspectGame.drive.last,localStorage.getItem('sz.guided.v1'),inspectGame.drive.wasInvalid])
 console.log('completed',stats,'peak',peak,'wall s',(Date.now()-start)/1000)
 assert.equal(stats[0],2);assert.equal(+stats[2],stats[1]);assert(!stats[3])
 await p.keyboard.up('ArrowUp');await p.keyboard.press('Escape');await p.click('#quit')
 await p.click('#watch');await wait(()=>inspectGame.drive.speed>10);await p.click('#pause');await p.click('#quit')
 assert.equal(errs.length,0);console.log('PASS')
}finally{console.log('errors',errs);await browser.close()}
