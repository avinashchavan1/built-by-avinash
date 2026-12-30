// Build an independently decodable, native-size random-access track from
// the exact rendered poses. Slow movement always uses the original master.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {readIndex} from './media-index.ts'
import assert from 'node:assert/strict'
export function encodeSeek(prefix,name){
 const source=prefix+'part'+name,file=prefix+'seek'+name+'.mp4'
 const stride=4
 execFileSync('ffmpeg',['-loglevel','error','-y','-hwaccel','videotoolbox','-r','120','-i',source+'.hevc','-vf','select=not(mod(n\\,'+stride+')),setpts=N/120/TB','-c:v','hevc_videotoolbox','-g','1','-bf','0','-q:v','86','-tag:v','hvc1','-movflags','+faststart',file],{stdio:'inherit'})
 const count=Math.ceil(JSON.parse(readFileSync(source+'.json')).length/stride)
 const data=readFileSync(file)
 const index=readIndex(new Uint8Array(data.subarray(0,262144)),data.length,count,true)
 assert.equal(index.keys.length,count+1)
 const stats=JSON.parse(execFileSync('ffprobe',['-loglevel','error','-select_streams','v:0','-show_entries','packet=flags:stream=width,height,nb_frames','-of','json',file]))
 assert.deepEqual([stats.streams[0].width,stats.streams[0].height,+stats.streams[0].nb_frames],[2880,1800,count])
 assert.ok(stats.packets.every(p=>p.flags.startsWith('K')))
 writeFileSync(prefix+'seek'+name+'.json',JSON.stringify({stride,offsets:index.offsets,description:[...index.description]}))
 console.log(name,count,data.length)
}
