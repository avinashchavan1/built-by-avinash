// Remux the offline hardware encoder's elementary stream with the exact
// source cadence. Verify every packet before publishing the pose table.
import {execFileSync} from 'node:child_process'
import {readFileSync,copyFileSync,mkdirSync,renameSync} from 'node:fs'
import assert from 'node:assert/strict'
const prefix=process.argv[2]||'/tmp/vande'
const poses=JSON.parse(readFileSync(prefix+'.json','utf8'))
assert.ok(poses[0]===-9&&poses.at(-1)===31&&poses.every((v,i)=>!i||v>=poses[i-1]))
mkdirSync('public/ride',{recursive:true})
const output='public/ride/export.tmp.mp4'
execFileSync('ffmpeg',['-v','error','-y','-r','120','-i',prefix+'.hevc','-c:v','copy','-tag:v','hvc1','-movflags','+faststart',output])
const data=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-count_packets','-show_entries',
 'stream=width,height,nb_read_packets,duration,avg_frame_rate,codec_tag_string','-of','json',output],{encoding:'utf8'}))
const stream=data.streams[0]
assert.equal(stream.width,3840)
assert.equal(stream.height,2160)
assert.equal(stream.codec_tag_string,'hvc1')
assert.equal(stream.avg_frame_rate,'120/1')
assert.equal(Number(stream.nb_read_packets),poses.length)
assert.ok(Math.abs(Number(stream.duration)*120-poses.length)<.01)
renameSync(output,'public/ride/journey.mp4')
copyFileSync(prefix+'.json','public/ride/frames.json')
console.log(stream)
