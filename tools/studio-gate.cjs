const {createHmac,timingSafeEqual,randomUUID}=require('node:crypto')
const lifetime=30*86400
const cookie='__Host-studio'
const types={html:'text/html',txt:'text/plain',js:'text/javascript',css:'text/css',jpg:'image/jpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml',ico:'image/x-icon',json:'application/json',woff:'font/woff',woff2:'font/woff2'}
const page=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Unlock Studio · Built by Avinash</title>
<style>
*{box-sizing:border-box}body{margin:0;display:grid;place-items:center;min-height:100svh;background:radial-gradient(ellipse at top,#1b1b21,black 65%);color:white;font:14px system-ui}
form{width:min(90vw,370px);background:#0c0c0e;border:1px solid #27272a;padding:38px 30px;border-radius:24px;text-align:center}
small{font:11px monospace;letter-spacing:2px;color:#aaa}h1{font-size:25px;letter-spacing:-1px;margin:18px 0 6px}p{color:#aaa;margin:0 0 22px}
input,button{width:100%;border-radius:12px;padding:14px;text-align:center}input{background:black;color:white;border:1px solid #39393d;font-size:24px;letter-spacing:14px;padding-left:28px;outline-offset:3px}
button{border:0;background:white;font:600 15px system-ui;cursor:pointer;margin:14px 0 20px}output{display:block;color:#fca5a5}footer{color:#999;font-size:12px}
</style><form method="post"><small>BUILT BY AVINASH</small><h1>Unlock Studio</h1><p>Enter your four-digit PIN</p>
<input required autofocus type="password" aria-label="Studio PIN" autocomplete="current-password" maxlength="4" inputmode="numeric" pattern="[0-9]{4}">
<button>Unlock Studio →</button><output role="alert"></output><footer>Stay unlocked on this browser for 30 days</footer></form>
<script>
const form=document.querySelector('form'),field=form.querySelector('input'),message=form.querySelector('output')
form.onsubmit=async e=>{
 e.preventDefault()
 form.querySelector('button').disabled=true
 try{
 const r=await fetch('/api/gate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'unlock',pin:field.value})})
 if(r.status===204){localStorage.setItem('studio:until',String(Date.now()+2592000000));location.reload();return}
 message.textContent=r.status===429?'Too many attempts. Try again in 10 minutes.':r.status===401?'Incorrect PIN. Try again.':'Studio unavailable.'
 }catch{message.textContent='Check your connection and browser storage.'}
 field.value='';field.focus();form.querySelector('button').disabled=false
}
</script></html>`

function createGate(assets,{KIT_PIN:pin,KIT_SECRET:key}){
 const failures=new Map()
 const sign=value=>createHmac('sha256',key).update(value).digest('hex')
 function valid(value){
  const [until,id,mac]=value.split('.')
  return Number(until)>Date.now()&&/^[a-f0-9]{64}$/.test(mac||'')&&timingSafeEqual(Buffer.from(mac),Buffer.from(sign(until+'.'+id)))
 }
 return function gate(req,res){
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('X-Robots-Tag','noindex, nofollow')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  function send(code,data='',type='text/plain'){
   res.statusCode=code
   res.setHeader('Content-Type',type)
   res.end(req.method==='HEAD'?undefined:data)
  }
  if(!key||key.length<32||!/^\d{4}$/.test(pin||''))return send(503)
  if(req.method==='POST'){
   if(req.headers.origin!=='https://'+req.headers.host||req.headers['content-type']!=='application/json')return send(403)
   const {action,pin:input}=req.body||{}
   function session(token,seconds){
    res.setHeader('Set-Cookie',cookie+'='+token+'; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age='+seconds)
    return send(204)
   }
   if(action==='logout')return session('',0)
   if(action!=='unlock')return send(400)
   const ip=req.headers['x-vercel-forwarded-for']||req.socket.remoteAddress
   const now=Date.now()
   for(const [addr,item] of failures)if(item.until<=now)failures.delete(addr)
   const item=failures.get(ip)||{count:0,until:now+600000}
   if(item.count>=5||failures.size>=10000)return send(429)
   if(typeof input!=='string'||!/^\d{4}$/.test(input)||!timingSafeEqual(Buffer.from(pin),Buffer.from(input))){
    item.count++;failures.set(ip,item);return send(401)
   }
   failures.delete(ip)
   const value=(now+lifetime*1000)+'.'+randomUUID()
   return session(value+'.'+sign(value),lifetime)
  }
  if(!['GET','HEAD'].includes(req.method))return send(405)
  const token=(req.headers.cookie||'').split(/; */).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)
  const file=String(req.query?.asset??req.url.split('?')[0]).replace(/^\/+|\/+$/g,'')
  if(!token||!valid(token))return /\.[^/]+$/.test(file)&&!file.endsWith('.html')?send(401):send(401,page,'text/html; charset=utf-8')
  const name=Object.hasOwn(assets,file)?file:(file?file+'/':'')+'index.html'
  if(!Object.hasOwn(assets,name))return send(404)
  return send(200,Buffer.from(assets[name],'base64'),types[name.split('.').pop()])
 }
}
module.exports=createGate
