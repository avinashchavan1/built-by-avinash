import fs from 'node:fs'
fs.mkdirSync("../../outputs/aurelle",{recursive:true})
let file=ext=>fs.readFileSync('dist/assets/'+fs.readdirSync('dist/assets').find(x=>x.endsWith(ext)),'utf8')
fs.writeFileSync('../../outputs/aurelle/Aurelle.html',fs.readFileSync('index.html','utf8').replace('</head>',()=>'<style>'+file('.css')+'</style></head>').replace(/<script.*script>/,()=>'<script type=module>'+file('.js').replaceAll('</script','<\\/script')+'</script>'))
let path='../../outputs/aurelle/Aurelle.html'
let html=fs.readFileSync(path,'utf8')
for(let f of ['6.jpg','94.jpg']){
 if(!html.includes('./'+f))throw Error(f)
 html=html.replaceAll('./'+f,()=> 'data:'+(f.endsWith('mp4')?'video/mp4':'image/jpeg')+';base64,'+fs.readFileSync('public/'+f,'base64'))
}
const media=fs.readFileSync('public/trailer.mp4','base64')
html=html.replace('<body',()=>'<script type="application/octet-stream" id="reel">'+media+'</script><body')
fs.writeFileSync(path,html)
