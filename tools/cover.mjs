import sharp from './image.mjs'
import fs from 'node:fs'
const id=process.argv[2]
if(!/^[a-z][a-z0-9-]*$/.test(id))throw Error('Expected project slug')
const {title}=JSON.parse(fs.readFileSync('projects/'+id+'/project.json'))
const label=(process.argv[3]||title).toUpperCase().replaceAll('&','&amp;').replaceAll('<','&lt;')
const sub=(process.argv[4]||'INTERACTIVE JOURNEY').toUpperCase().replaceAll('&','&amp;').replaceAll('<','&lt;')
const overlay=Buffer.from(`<svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#08101b" stop-opacity=".48"/><stop offset=".34" stop-opacity="0"/><stop offset=".55" stop-opacity="0"/><stop offset=".87" stop-color="#08101b" stop-opacity=".93"/><stop offset="1" stop-color="#040811"/></linearGradient></defs>
<rect width="1080" height="1920" fill="url(#v)"/>
<g text-anchor="middle" fill="#fff7e8"><text x="540" y="1420" font-family="Georgia,serif" font-size="${Math.min(130,Math.floor(1310/label.length))}">${label}</text>
<path d="M482 1478h116" stroke="#ffb270" stroke-width="4"/>
<text x="540" y="1562" font-family="Arial" font-size="33" letter-spacing="8">${sub}</text>
<text x="540" y="1790" font-family="Arial" font-size="24" letter-spacing="2">@builtbyavinash</text></g></svg>`)
await sharp('outputs/'+id+'-portrait.jpg').resize(1080,1920).composite([{input:overlay}]).jpeg({quality:92}).toFile('launch-kit/public/'+id+'-cover.jpg')
await sharp('outputs/'+id+'-hero.jpg').jpeg({quality:90}).toFile('launch-kit/public/'+id+'.jpg')
