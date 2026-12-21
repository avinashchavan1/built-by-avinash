import {seats,sections,total,type Seat} from './layout'

export const key='motera:ahmedabad:india:practice:afternoon:v1'
export const money=(n:number)=>'₹'+n.toLocaleString('en-IN')
export function read(){
 try{return JSON.parse(localStorage.getItem(key)||'[]') as string[]}catch{return []}
}
export const label=(s:Seat)=>s.section+' · '+s.row+s.number
export function save(items:Seat[]){
 const c=document.createElement('canvas');c.width=1200;c.height=690+items.length*64
 const g=c.getContext('2d')!
 g.fillStyle='#0d2453';g.fillRect(0,0,c.width,c.height)
 ;['#f39640','#fff','#1c9b62'].forEach((color,i)=>{g.fillStyle=color;g.fillRect(i*400,0,400,18)})
 function line(text:string,y:number,size:number,color='#fff'){
 g.fillStyle=color;g.font=size+'px Arial';g.fillText(text,80,y)
 }
 line('M O T E R A     /     A H M E D A B A D',110,30,'#ffd192')
 line('Team India',240,106)
 line('Narendra Modi Stadium   ·   Afternoon practice',314,42)
 items.forEach((s,i)=>line(label(s)+'    '+money(s.price),420+i*64,38))
 line('Demo total    '+money(total(items)),c.height-154,42,'#ffd192')
 line('SIMULATED TICKET   /   NO CHARGE   /   NOT VALID FOR ENTRY',c.height-65,28)
 const a=document.createElement('a');a.href=c.toDataURL();a.download='Motera-Team-India.png';a.click()
}
