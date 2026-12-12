import {asset} from './asset.js'
import {Drive,Road,LEN,turns,clamp} from './drive.js'
import {World} from './world.js'
import {Motor} from './sound.js'
const $=s=>document.getElementById(s),set=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v}
const down=new Set(),motor=new Motor()
let mode='load',muted=false,assist=true,view=0,demo=false,road,world,d,gridTime=0,lights=0,prev=0,best=0,elapsed=0,acc=0,lastSector=1
const buttons=(id,f)=>$(id).onclick=()=>{f();$(id).blur()}
const state=s=>{mode=s;document.body.dataset.mode=s}
let trace=[],reference=[]
function delta(){
 const el=$('delta')
 if(demo||d.invalid||d.d<12||!reference.length){el.textContent='';return}
 const i=Math.floor(d.d/10),a=reference[i],b=reference[i+1]
 if(a===undefined||b===undefined){el.textContent='';return}
 const diff=d.clock-(a+(b-a)*(d.d/10-i))
 set('delta',(diff>0?'+':'−')+Math.abs(diff).toFixed(3))
 el.style.color=diff>0?'#ff9174':'#58f1c0'
}
const recordKey=()=>assist?'sz.guided.v1':'sz.manual.v1'
const time=t=>{let ms=Math.round(t*1000);return Math.floor(ms/60000)+':'+(ms%60000/1000).toFixed(3).padStart(6,'0')}
const pad=n=>('0'+n).slice(-2)
function start(watch){
 if(!world?.ready)return
 motor.start();demo=watch;gridTime=0;lights=0;acc=0;lastSector=1;d=new Drive(road,assist||demo)
 try{best=Number(localStorage.getItem(recordKey()))||0}catch{best=0}
 trace=[0];reference=[]
 try{const saved=JSON.parse(localStorage.getItem(recordKey()+'.trace'));if(saved?.time===best)reference=saved.trace}catch{}
 state('grid');show()
}
function pause(){if(mode==='race'||mode==='grid'){down.clear();state('pause')}else if(mode==='pause'){motor.start();state(gridTime<3.35?'grid':'race')}}
function home(){down.clear();d=new Drive(road,assist);lights=0;demo=false;state('menu')}
function camera(){view=(view+1)%3;show()}
function mute(){muted=!muted;$('sound').classList.toggle('muted',muted)}
function full(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
buttons('start',()=>start(false));buttons('watch',()=>start(true));buttons('resume',pause);buttons('quit',home);buttons('again',()=>start(demo))
buttons('quality',()=>{if(world){world.high=!world.high;world.resize();set('quality',world.high?'ULTRA':'SPORT')}})
buttons('assist',()=>{assist=!assist;$('assist').classList.toggle('off',!assist);$('assist').querySelector('strong').textContent=assist?'ON':'OFF'})
buttons('sound',mute);buttons('full',full);buttons('view',camera);buttons('pause',pause)
addEventListener('keydown',e=>{
 if(mode==='load'||e.ctrlKey||e.metaKey||e.altKey)return
 if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Enter'].includes(e.code))e.preventDefault()
 down.add(e.code);if(e.repeat)return
 if(e.code==='Enter'){if(mode==='menu')start(false);else if(mode==='pause')pause()}
 if(e.code==='KeyC'&&mode!=='menu')camera()
 if(e.code==='KeyM')mute()
 if(e.code==='KeyF')full()
 if(e.code==='KeyR'&&mode!=='menu')start(demo)
 if(e.code==='KeyV'&&mode==='menu')start(true)
 if(e.code==='Escape'||e.code==='KeyP')pause()
 if(e.code==='KeyH')world.solidHalo=!world.solidHalo
})
addEventListener('keyup',e=>down.delete(e.code))
addEventListener('blur',()=>{down.clear();if(['grid','race'].includes(mode))pause();motor.tick({...d,view,paused:true,muted,dt:.03})})
addEventListener('resize',()=>world?.resize())
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);down.add(b.dataset.key)}
 b.onpointerup=b.onlostpointercapture=b.onpointercancel=()=>down.delete(b.dataset.key)
}
const held=(a,b)=>+(down.has(a)||down.has(b))
const c=$('map').getContext('2d'),path=new Path2D()
function xy(f){return [228-((f.y-90)*.315+(f.x-435)*.061),151-((f.x-435)*.239-(f.y-90)*.046)]}
function map(){
 c.clearRect(0,0,440,300);c.lineJoin='round';c.strokeStyle='#111b23ac';c.lineWidth=16;c.stroke(path);c.strokeStyle='#f4f5fae6';c.lineWidth=7;c.stroke(path)
 const [x,y]=xy(road.at(d.d))
 c.beginPath();c.arc(x,y,11,0,Math.PI*2);c.strokeStyle='white';c.lineWidth=4;c.fillStyle='#ff5125';c.fill();c.stroke()
}
function show(){
 set('gear',d.speed>.12?d.gear:'N');set('speed',Math.round(d.speed*3.6).toString().padStart(3,'0'))
 set('view',['CHASE','T-CAM','COCKPIT'][view]);set('running',demo?'시범 주행':assist?'ASSIST':'MANUAL')
 set('lap','LAP '+pad(d.lap));set('time',time(d.clock));set('best',best&&!demo?time(best):'–:––.–––')
 $('time').style.color=d.invalid?'#ff684e':''
 document.querySelector('.rev i').style.width=clamp((d.rpm-2500)/110,5,100)+'%'
 $('gas').style.width=d.throttle*50+'%';$('brake').style.width=d.brake*50+'%'
 document.querySelectorAll('.splits i').forEach((o,i)=>o.classList.toggle('done',i<d.sector-1))
 document.querySelectorAll('#count i').forEach((o,i)=>o.classList.toggle('lit',i<lights))
 const next=turns.findIndex(n=>n>d.d-15),num=next<0?0:next
 set('corner','T'+pad(num+1)+'   /   '+Math.max(0,Math.round(turns[num]+(next<0?LEN:0)-d.d))+' M')
 const goal=road.at(d.d+d.speed*.24).target
 set('guidance',!demo&&!assist&&d.speed>goal+1?'BRAKE   '+Math.round(goal*3.6)+' KM/H':'')
 set('feedback',d.hold>0?d.feedback:mode==='race'&&d.d<0&&d.speed<.5?'W 또는 ↑ 로 출발':'')
 map();delta()
}
function tick(dt){
 if(mode==='grid'){
  gridTime+=dt
  const count=Math.max(0,Math.min(5,Math.floor((gridTime-.28)/.485)+1))
  if(count>lights){lights=count;motor.beep(false)}
  if(gridTime>=3.35){state('race');lights=0;motor.beep(true)}
  d.rpm=held('KeyW','ArrowUp')?8200:3600
 }else if(mode==='race'){
  acc+=dt
  const gas=held('KeyW','ArrowUp'),brake=held('KeyS','ArrowDown')||+down.has('Space'),turn=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
  while(acc>=1/120){
   const from=d.d
   d.step(1/120,gas,brake,turn,demo);acc-=1/120
   if(d.d>=10*trace.length)trace.push(d.clock-(d.d-trace.length*10)/(d.d-from)/120)
   if(d.finished){
    let pb=!demo&&!d.wasInvalid&&(!best||d.last<best)
    if(pb){
     best=d.last;reference=trace
     try{localStorage.setItem(recordKey(),String(best));localStorage.setItem(recordKey()+'.trace',JSON.stringify({time:best,trace}))}catch{}
    }
    trace=[0]
    d.feedback=(d.wasInvalid?'INVALID':pb?'PERSONAL BEST':'LAP '+pad(d.lap-1))+'    '+time(d.last);d.hold=4
   }else if(d.sector>lastSector){d.feedback='S'+lastSector+'    '+time(d.clock);d.hold=2}
   lastSector=d.sector
  }
 }
}
function frame(now){
 const dt=clamp((now-prev)*.001,0,.085);prev=now
 if(mode!=='pause')elapsed+=dt
 tick(dt)
 motor.tick({...d,view,paused:mode==='pause'||mode==='menu',muted,dt})
 if(mode==='race'||mode==='grid')show()
 world.draw(d,view,mode,elapsed,dt,lights)
 requestAnimationFrame(frame)
}
async function init(){
 road=new Road((await (await fetch(asset('line.json'))).json()).points)
 road.p.forEach((p,i)=>{if(i%6===0)path.lineTo(...xy(p))});path.closePath()
 world=new World($('game'),road)
 await world.load(t=>$('loadbar').style.width=Math.round(t*100)+'%')
 $('loadbar').style.width='100%';home()
 if(location.search.includes('inspect')){
  window.inspectGame={motor,world,road,get drive(){return d},get mode(){return mode},get view(){return view},
   pose(dist,v=0){d=new Drive(road,true);d.offset=0;d.d=dist;view=v;gridTime=4;state('race');d.rpm=7000;lights=0;show()},
   step(seconds,auto=true){for(let i=0;i<seconds*120;i++){d.step(1/120,1,0,0,auto)};show()},
   home
  }
 }
 requestAnimationFrame(frame)
}
init().catch(e=>{console.error(e);set('loadcopy','로딩 오류 · '+e.message)})
