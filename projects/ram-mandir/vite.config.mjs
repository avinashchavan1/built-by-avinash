import {existsSync} from 'node:fs'
// Prepared tracks are optional. New projects render live before their first bake.
export default ({mode})=>({
 define:{'import.meta.env.VITE_STUDIO_TRACK':JSON.stringify(mode!=='master'&&existsSync(new URL('./public/journey120/poses.json',import.meta.url)))},
 server:{fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/projects/*/private/**']}}
})
