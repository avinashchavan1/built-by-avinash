export type Point=[number,number,number]
export type View={name:string,position:Point,target:Point}
export const stops:View[]=[
 {name:'Private suite',position:[0,26.78,116],target:[0,8,0]},
 {name:'Club balcony',position:[0,26.65,110.38],target:[0,1,0]},
 {name:'Grand entrance',position:[0,12.5,221],target:[0,22,154]},
 {name:'Players’ walk',position:[0,11.65,151],target:[0,11,115]},
 {name:'South stand',position:[0,11.65,94],target:[0,9,0]},
 {name:'Ahmedabad from above',position:[22,198,293],target:[0,19,0]},
 {name:'Over the square',position:[-19,162,90],target:[0,0,0]},
 {name:'Pitch level',position:[3,1.65,-16],target:[0,1.15,-9]},
 {name:'Upper stand',position:[-85,48,96],target:[0,1,0]},
 {name:'At the crease',position:[1.85,1.17,-11.65],target:[.18,.96,-9.1]},
 {name:'Side on',position:[2.2,1.52,5.7],target:[.15,1,9.1]},
 {name:'Run-up',position:[5.1,1.35,13],target:[3,1.05,15]}
]
export const routes=[[0,1,8],[2,3,4],[5,6,7],[9,10,11]]
export const sections=[
 ['South Premium West',-.31,0,4800],['South Premium East',.31,0,4800],
 ['Block B',-1.44,0,1800],['Block G',1.57,0,1800],
 ['Block N',3.05,1,950],['Block J',-.92,1,1200],
 ['Block R',.92,1,1200],['North Corporate Box',2.91,2,8500],
 ['Block A',-.88,0,2200],['Block C',-2.02,0,1800],['Block D',-2.6,0,1900],
 ['Block E',2.62,0,1900],['Block F',2.08,0,1800],['Block H',.93,0,2200],
 ['Block K',-1.54,1,1100],['Block L',-2.08,1,1000],['Block M',-2.62,1,950],
 ['Block P',2.36,1,1000],['Block Q',1.59,1,1100],['South Premium Centre',0,0,5200]
] as const
export const seats=sections.flatMap(([section,a,tier,price],k)=>Array.from({length:24},(_,i)=>{
 const row=Math.floor(i/8),number=i%8+1
 const r=tier===2?109+row*1.2:(tier?112:80)+(row+13.5)*.8
 const bays=tier?72:48,arc=Math.PI*2/bays
 const per=Math.floor((r-.4)*arc/.53)-2
 const bay=Math.floor(a/arc)
 const theta=tier===2?a+(4.5-number)*.55/r:bay*arc+(.64+(Math.floor(per/2)+4-number+.5)*(r*arc-1.28)/per)/r
 const y=tier===2?25:(tier?31:2.3)+(13+row)*(tier?.55:.42)
 const position:Point=[r*Math.sin(theta),y+1.24,r*Math.cos(theta)]
 return {id:k+'-'+i,section,price,position,theta,row:'ABC'[row],number,taken:false}
}))
export type Seat=Omit<typeof seats[number],'section'>&{section:string}
export const total=(items:Seat[])=>items.reduce((sum,s)=>sum+s.price,0)

// Keep the original camera anchors and ticket keys. The bowl supplies the
// inventory from its physical rows, including gaps at portals and stairs.
export const inventory=new Map<string,Seat>()
export const rowName=(n:number)=>(n>=26?'A':'')+String.fromCharCode(65+n%26)
export function standForBay(upper:boolean,bay:number){
 const angle=(bay+.5)*Math.PI*2/(upper?72:48)
 let best=Infinity,block=0
 sections.forEach(([,a,tier],k)=>{
 if(tier!==Number(upper))return
 const d=Math.abs(Math.atan2(Math.sin(angle-a),Math.cos(angle-a)))
 if(d<best){best=d;block=k}
 })
 return block
}

// Angular separation of the two wickets and a ray to the canopy plane.
export function sight(s:Seat,golden=false){
 const [x,y,z]=s.position
 const distance=Math.hypot(x,y,z)
 const span=Math.atan2(20.12*Math.hypot(x,y),distance**2-10.06**2)*180/Math.PI
 const ray=(62-y)/(golden?159:390)
 const shade=Math.hypot(x-240*ray,z+270*ray)>=119
 return 'Est. '+Math.round(distance)+' m to centre · '+(shade?'Shade':'Sun')+' · '+(span>10?'Wide':span>6?'Medium':'Narrow')+' pitch view'
}
