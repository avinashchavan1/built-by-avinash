import {paint} from '../materials/surface'

// Separate front and rear panels. Keep the number on the plain back so
// teammates remain identifiable as they exchange ends.
export function jersey(back=false,number=18){
 return paint(1024,1280,c=>{
 c.scale(2,2)
 const g=c.createLinearGradient(0,0,0,640)
 g.addColorStop(0,'#2186d2');g.addColorStop(.45,'#136ac0');g.addColorStop(1,'#06428f')
 c.fillStyle=g;c.fillRect(0,0,512,640)
 if(!back){
 c.fillStyle='#00276261'
 for(let x=12;x<512;x+=98)c.fillRect(x,0,49,640)
 }
 for(let y=0;y<640;y+=5)for(let x=0;x<512;x+=5){
 c.fillStyle=(x+y)%10?'#c0eaff0c':'#031f5919'
 c.fillRect(x,y,3,3)
 }
 for(const edge of [0,512]){
 c.save();c.translate(edge,0);c.scale(edge?-1:1,1)
 c.fillStyle='#ef531c';c.beginPath();c.moveTo(0,95);c.lineTo(67,354);c.lineTo(0,298);c.fill()
 c.strokeStyle='#96bfee70';c.lineWidth=2;c.setLineDash([4,3]);c.stroke()
 for(let i=0;i<3;i++){c.fillStyle='#f4f8ff';c.fillRect(21,10+i*13,141,8)}
 c.restore()
 }
 for(let i=0;i<9;i++){
 const y=431+i*23
 const fold=c.createLinearGradient(0,y,0,y+25)
 fold.addColorStop(0,'#01133500');fold.addColorStop(.48,'#01133545');fold.addColorStop(1,'#96eaff18')
 c.fillStyle=fold;c.beginPath();c.moveTo(48,y);c.quadraticCurveTo(152,y+33,471,y-14);c.lineTo(63,y+30);c.fill()
 }
 const depth=back?28:99
 ;['#189963','#fff','#ff792d'].forEach((col,i)=>{
 c.strokeStyle=col;c.lineWidth=10;c.beginPath();c.moveTo(131,-6-i*10);c.lineTo(256,depth-i*10);c.lineTo(381,-6-i*10);c.stroke()
 })
 c.textAlign='center';c.fillStyle='#ff942b'
 if(back){c.font='bold 84px Arial';c.fillText('IND',256,191);c.font='bold 270px Arial';c.fillText(String(number),256,456)}
 else{
 c.font='900 97px Arial';c.fillText('INDIA',256,411)
 c.fillStyle='white';c.font='900 76px Arial';c.fillText('apollo',256,262)
 c.font='italic bold 30px Arial';c.fillText('TYRES',294,294)
 c.save();c.translate(100,176);c.rotate(-.55)
 for(let i=0;i<3;i++)c.fillRect(i*18,-13-i*6,13,16+i*11)
 c.restore()
 for(const [i,col] of ['#edbc51','#145094','#edbc51','#fff1b9','#4473a3'].entries()){
 c.beginPath();c.arc(386,151,[36,32,21,18,10][i],0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 c.fillStyle='#ffdc80';c.font='18px Arial';c.fillText('★ ★ ★',386,107)
 }
 })
}
