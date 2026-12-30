import {build} from 'esbuild'
import {createServer} from 'vite'
import {mkdirSync} from 'node:fs'
import {encodeJourney} from '../../../shared/encode.mjs'
import {encodeSeek} from '../../../shared/encode-seek.mjs'
import {packageJourney} from '../../../shared/package-journey.mjs'
const {outputFiles}=await build({stdin:{contents:"export * from './src/camera/layout';export * from '../../shared/motion'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {stops,motionDefaults}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const density=motionDefaults.fps*2
const segment=Array.from({length:(stops.length-1)*density+1},(_,i)=>i/density)
mkdirSync('private',{recursive:true})
const server=await createServer({mode:'master',server:{host:'127.0.0.1'}})
try{
 await server.listen()
 await encodeJourney({segment,path:'private/partA',url:server.resolvedUrls.local[0]})
}finally{await server.close()}
encodeSeek('private/','A')
packageJourney({dir:'public/journey120',folder:'private/',names:['A'],credit:'Rendered from the local studio scene'})
