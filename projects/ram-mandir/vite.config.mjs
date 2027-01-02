import {existsSync} from 'node:fs'
// Prepared tracks are optional. New projects render live before their first bake.
export default ({mode})=>({
 plugins:[progressEntry()],
 define:{'import.meta.env.VITE_STUDIO_TRACK':JSON.stringify(mode!=='master'&&existsSync(new URL('./public/journey120/poses.json',import.meta.url)))},
 server:{fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/projects/*/private/**']}}
})

// The Fetch stream exposes decoded bytes even when the CDN compresses JS.
// Embed the exact decoded size of the single entry so progress uses the same units.
function progressEntry(){
 return {
  name:'ram-mandir-progress',apply:'build',
  transformIndexHtml(html,{bundle}){
   const entries=Object.values(bundle).filter(item=>item.type==='chunk')
   if(entries.length!==1)throw Error('Update the progress loader for split chunks')
   const entry=entries[0]
   const tag=/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/
   const src=html.match(tag)?.[1]
   if(!src?.endsWith(entry.fileName))throw Error('Missing walkthrough module')
   return html.replace(tag,'').replace('/* load-entry */',
    'loadEntry('+JSON.stringify(src)+','+Buffer.byteLength(entry.code)+').catch(loadingError)')
  }
 }
}
