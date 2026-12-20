const {test}=require('node:test')
const assert=require('node:assert/strict')
const createGate=require('./studio-gate.cjs')
const assets={'index.html':'aGk=','project/example/index.txt':'aGk=','image.webp':'aGk='}
const credentials={KIT_PIN:'0101',KIT_SECRET:'x'.repeat(64)}
function request(gate,url,body,cookie=''){
 const headers={host:'studio.test',origin:'https://studio.test','content-type':'application/json',cookie}
 const res={setHeader(k,v){this[k]=v},end(data){this.data=data}}
 gate({url,method:body?'POST':'GET',headers,body,socket:{remoteAddress:'local'}},res)
 return res
}
test('server guards every file and clears the cookie on lock',()=>{
 const gate=createGate(assets,credentials)
 assert.equal(request(createGate(assets,{}),'/').statusCode,503)
 const login=request(gate,'/api/gate',{action:'unlock',pin:credentials.KIT_PIN})
 assert.equal(login.statusCode,204)
 assert.match(login['Set-Cookie'],/HttpOnly; Secure; SameSite=Lax; Path=\/; Max-Age=2592000/)
 for(const url of ['/','/project/example/index.txt','/image.webp']){
  assert.equal(request(gate,url).statusCode,401)
  const r=request(gate,url,null,login['Set-Cookie'].split(';')[0])
  assert.equal(r.data.toString(),'hi')
  assert.equal(r['Cache-Control'],'private, no-store')
 }
 assert.match(request(gate,'/api/gate',{action:'logout'})['Set-Cookie'],/Max-Age=0/)
})
test('throttles failed entries',()=>{
 const gate=createGate(assets,credentials)
 const attempt=()=>request(gate,'/api/gate',{action:'unlock',pin:''}).statusCode
 for(let i=0;i<5;i++)assert.equal(attempt(),401)
 assert.equal(attempt(),429)
})
