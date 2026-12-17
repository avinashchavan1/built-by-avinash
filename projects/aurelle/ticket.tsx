import {useEffect,useState} from 'react'
import {Check,ChevronLeft,ChevronRight,Download,X} from 'lucide-react'

export type Booking={id:string,date:string,seats:string[],combos:number,total:number}
const key='aurelle.tickets.v1'
export const showDate=()=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric'}).format(new Date())
export function loadTickets():Booking[]{
 try{
 const data=JSON.parse(localStorage.getItem(key)||'[]')
 return Array.isArray(data)?data.filter(b=>b&&/^\d{9}$/.test(b.id)&&Array.isArray(b.seats)&&b.seats.length>0&&b.seats.every((s:string)=>/^[A-J](1[0-8]|[1-9])$/.test(s))&&Number.isFinite(b.total)&&typeof b.date==='string'):[]
 }catch{return []}
}
export function saveTickets(items:Booking[]){
 try{localStorage.setItem(key,JSON.stringify(items));return true}catch{return false}
}
export function createTicket(seats:string[],combos:number,total:number):Booking{
 const id=String(100000000+crypto.getRandomValues(new Uint32Array(1))[0]%900000000)
 return {id,date:showDate(),seats:[...seats].sort((a,b)=>a.localeCompare(b,'en',{numeric:true})),combos,total}
}

// Code 39. Each symbol alternates five bars with four spaces.
export function barcode(id:string){
 const codes:Record<string,string>={'*':'nwnnwnwnn','0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw','5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn'}
 return Array.from('*'+id+'*',symbol=>Array.from(codes[symbol],v=>v==='w'?3:1).concat(1)).flat()
}
export function renderTicket(b:Booking,art?:HTMLImageElement){
 const canvas=document.createElement('canvas')
 const extra=Math.floor((b.seats.length-1)/9)*43
 const cut=886+extra,H=cut+304
 canvas.width=900;canvas.height=H
 const c=canvas.getContext('2d')!
 const text=(value:string,x:number,y:number,font:string,color:string,max=800,align:CanvasTextAlign='left')=>{
 c.font=font;c.fillStyle=color;c.textAlign=align;c.fillText(value,x,y,max)
 }
 const cream='#fff3d9',gold='#f2cd8e',ink='#142e2b'
 const label=(v:string,x:number,y:number)=>text(v,x,y,'600 22px Arial',gold)
 c.save();c.beginPath();c.roundRect(0,0,900,H,44);c.clip()
 const g=c.createLinearGradient(0,0,900,cut)
 g.addColorStop(0,'#204a40');g.addColorStop(.61,'#0a2725');g.addColorStop(1,'#163e38')
 c.fillStyle=g;c.fillRect(0,0,900,H)
 if(art){
 c.drawImage(art,455,-52,445,668)
 const fade=c.createLinearGradient(455,0,900,0)
 fade.addColorStop(0,'#143832');fade.addColorStop(.6,'#14383211');fade.addColorStop(1,'#14383220')
 c.fillStyle=fade;c.fillRect(455,0,445,616)
 const bottom=c.createLinearGradient(0,160,0,530);bottom.addColorStop(0,'#102f2a00');bottom.addColorStop(1,'#102f2a')
 c.fillStyle=bottom;c.fillRect(455,160,445,456)
 }
 c.strokeStyle='#efcf8f29';c.lineWidth=1.5
 for(let i=0;i<22;i++){c.beginPath();c.ellipse(94,575,440+i*17,297+i*9,-.45,0,Math.PI*2);c.stroke()}
 c.lineWidth=2;c.strokeStyle='#e4c18199';c.beginPath();c.roundRect(22,22,856,H-44,30);c.stroke()
 c.save();c.translate(65,57);c.scale(1.48,1.48);c.strokeStyle=gold;c.lineWidth=1.7
 c.stroke(new Path2D('M2 35L20 3L38 35H32L20 14L8 35Z M14 35L20 24L26 35Z'));c.restore()
 text('A U R E L L E',142,100,'bold 34px Georgia',cream)
 label('B E N G A L U R U',67,176)
 text('Avengers',62,298,'90px Georgia',cream)
 text('Doomsday',59,397,'italic 108px Georgia',gold,662)
 text('English    /    Dolby Atmos    /    Recliner',68,458,'29px Arial',cream)
 c.fillStyle='#0e302c';c.fillRect(24,492,852,cut-492)
 c.fillStyle='#d5ac6e88';c.fillRect(56,492,788,2)
 label('D A T E',66,554);label('T I M E',403,554);label('S C R E E N',686,554)
 text(b.date,66,615,'44px Georgia',cream,316)
 text('7:30 PM',403,615,'44px Georgia',cream)
 text('01',686,615,'44px Georgia',cream)
 label('S E A T S    /    '+b.seats.length,66,690)
 for(let i=0;i<b.seats.length;i+=9)text(b.seats.slice(i,i+9).join('   '),65,762+43*i,b.seats.length<=5?'bold 62px Georgia':'bold 37px Georgia',cream,767)
 text(b.combos?b.combos+' × Popcorn + cola':'Recliner seating',66,cut-50,'29px Arial',cream)
 text('₹'+b.total.toLocaleString('en-IN'),830,cut-50,'bold 34px Arial',gold,265,'right')
 c.fillStyle='#faedcf';c.fillRect(0,cut,900,304)
 c.setLineDash([12,12]);c.strokeStyle='#b18b58';c.lineWidth=3;c.beginPath();c.moveTo(0,cut);c.lineTo(900,cut);c.stroke();c.setLineDash([])
 const widths=barcode(b.id)
 let x=Math.round((900-widths.reduce((a,n)=>a+4*n,0))/2)
 c.fillStyle=ink
 widths.forEach((width,i)=>{if(i%2===0)c.fillRect(x,cut+48,width*4,103);x+=width*4})
 text('AU  /  '+b.id.match(/.../g)!.join('   '),450,cut+205,'bold 32px monospace',ink,740,'center')
 text('COLLECTOR’S TICKET   ·   NOT VALID FOR ENTRY',450,cut+262,'600 21px Arial','#685739',780,'center')
 c.restore();c.globalCompositeOperation='destination-out'
 for(const xx of [0,900]){c.beginPath();c.arc(xx,cut,28,0,Math.PI*2);c.fill()}
 return canvas.toDataURL('image/png')
}

export function Pass({items,close,fresh,saved}:{items:Booking[],close:()=>void,fresh:boolean,saved:boolean}){
 const [page,show]=useState(0),b=items[page]
 const [image,setImage]=useState({id:'',url:''})
 useEffect(()=>{
 let live=true
 const art=new Image()
 const draw=(img?:HTMLImageElement)=>{if(live)setImage({id:b.id,url:renderTicket(b,img)})}
 art.onload=()=>draw(art);art.onerror=()=>draw();art.src='./6.jpg'
 return ()=>{live=false}
 },[b])
 const ready=image.id===b.id
 return <section className="passStage" role="dialog" aria-label="Your tickets">
 <button className="close" aria-label="Close ticket" onClick={close}><X/></button>
 <div className="passBody">
 <small>{fresh&&page===0?<><Check/> Booking confirmed</>:'My tickets'}</small>
 {ready?<div className="foil" onPointerMove={e=>{
 const el=e.currentTarget,r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 el.style.transform='perspective(980px) rotateY('+(x-.5)*19+'deg) rotateX('+( .5-y)*17+'deg)'
 el.style.setProperty('--shine',x*100+'%')
 }} onPointerLeave={e=>e.currentTarget.removeAttribute('style')}><img key={b.id} className="passArt" src={image.url} alt={'Avengers: Doomsday, Aurelle Bengaluru, screen 01, '+b.date+', 7:30 PM. Seats '+b.seats.join(', ')+'. '+b.combos+(b.combos===1?' combo. Total ₹':' combos. Total ₹')+b.total+'. Ticket AU '+b.id+'. Collector’s ticket, not valid for entry.'}/></div>:<p>Preparing ticket…</p>}
 {!saved&&<p>Save a copy before closing this tab.</p>}
 {items.length>1&&<div className="passNav"><button aria-label="Newer ticket" disabled={!page} onClick={()=>show(page-1)}><ChevronLeft/></button>{page+1} / {items.length}<button aria-label="Older ticket" disabled={page===items.length-1} onClick={()=>show(page+1)}><ChevronRight/></button></div>}
 <div className="passActions"><button onClick={close}>Done</button>
 {ready&&<a className="primary" download={'Aurelle-'+b.id+'.png'} href={image.url}><Download size={17}/>Save ticket</a>}</div>
 </div></section>
}
