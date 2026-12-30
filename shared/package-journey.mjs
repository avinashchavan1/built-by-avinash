import {execFileSync} from 'node:child_process'
import {copyFileSync,readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {readIndex} from './media-index.ts'
export function packageJourney({dir,folder,names,credit,preserve=false,maxStep=.00836}){
mkdirSync(dir,{recursive:true})
const rights=JSON.parse(readFileSync('rights.json','utf8'))
function register(path){
 rights[path]={status:'local',terms:'Local render. Same underlying rights as the live scene.',credit,sha256:createHash('sha256').update(readFileSync(path)).digest('hex')}
}
const timeline=[]
for(const name of names){
 const prefix=folder+'part'+name,poses=JSON.parse(readFileSync(prefix+'.json','utf8'))
 const output=dir+'/'+name+'.mp4'
 execFileSync('ffmpeg',['-v','error','-y','-r','120','-i',prefix+'.hevc','-c:v','copy','-tag:v','hvc1','-movflags','+faststart',prefix+'.mp4'])
 const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=width,height,nb_frames,avg_frame_rate,has_b_frames','-of','json',prefix+'.mp4'])).streams[0]
 assert.deepEqual([info.width,info.height,+info.nb_frames,info.avg_frame_rate,info.has_b_frames],[2880,1800,poses.length,'120/1',0])
 const data=readFileSync(prefix+'.mp4')
 const {keys,offsets,description}=readIndex(new Uint8Array(data.subarray(0,262144)),data.length,poses.length)
 assert.ok(keys.every((k,i)=>!i||k-keys[i-1]<=20))
 console.log(name,poses.length,'samples',keys.length-1,'groups',data.length,'bytes')
 const seek=JSON.parse(readFileSync(folder+'seek'+name+'.json','utf8'))
 const fastFile=dir+'/seek'+name+'.mp4'
 copyFileSync(folder+'seek'+name+'.mp4',fastFile)
 register(fastFile)
 timeline.push({name,poses,keys,offsets,description:[...description],seek})
 renameSync(prefix+'.mp4',output)
 register(output)
}
if(preserve){
 const previous=JSON.parse(readFileSync(dir+'/poses.json','utf8'))
 for(const part of previous)if(!timeline.some(s=>s.name===part.name))timeline.push(part)
 timeline.sort((a,b)=>a.poses[0]-b.poses[0])
}
const poses=timeline.flatMap(section=>section.poses)
assert.ok(poses.every((v,i)=>!i||v>poses[i-1]&&v-poses[i-1]<maxStep))
const manifest=dir+'/poses.json'
writeFileSync(manifest,JSON.stringify(timeline))
register(manifest)
writeFileSync('rights.json',JSON.stringify(rights,null,2)+'\n')
}
