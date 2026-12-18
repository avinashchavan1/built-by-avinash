import fs from 'node:fs'
const html=fs.readFileSync('dist/index.html','utf8')
 .replace(/<script[^>]*src="(.+?)"[^>]*><\/script>/,(_,p)=>'<script type="module">'+fs.readFileSync('dist/'+p,'utf8').replaceAll('</script>','<\\/script>')+'</script>')
 .replace(/<link[^>]*href="(.+?)"[^>]*>/,(_,p)=>'<style>'+fs.readFileSync('dist/'+p,'utf8')+'</style>')
fs.mkdirSync('../../outputs',{recursive:true})
fs.writeFileSync('../../outputs/Motera.html',html)
