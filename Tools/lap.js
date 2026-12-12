import {Road,Drive} from '../src/drive.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
for(const demo of [true,false]){
 let a=new Drive(new Road(JSON.parse(fs.readFileSync('Play/line.json')).points)),max=0,peak=0
 for(let i=0;i<30000;i++){a.step(1/120,1,0,0,demo);max=Math.max(Math.abs(a.offset),max);peak=Math.max(a.speed*3.6,peak);if(a.finished){console.log(demo,a.lap,a.last,a.wasInvalid,max,peak);assert(!a.wasInvalid)}}
 assert(a.lap>=3);assert(peak>300)
}
