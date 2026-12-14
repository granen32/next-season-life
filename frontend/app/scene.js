const palette=[
['#86cff2','#ffedcd','#879ac0','#658ba0','#62b8c3','#357866','#8ebd55','#ffb9bb'],
['#65b9e5','#fff4b2','#6ca4b3','#307980','#4aaaba','#205b50','#80b843','#51a654'],
['#ba9bc8','#ffd191','#bd7e83','#88586a','#ba8082','#914843','#e19542','#f36f39'],
['#6376ae','#fbb99d','#7b79a7','#47557e','#798eb4','#364771','#d9e9ee','#b9dae8']]
export function scene(ctx,n,t,age=20){
const [sky,haze,m1,m2,lake,tree,lawn,leaf]=palette[n%4]
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)}
const disk=(x,y,r,c)=>{for(let j=-r;j<=r;j++){let a=Math.round(Math.sqrt(r*r-j*j));rect(x-a,y+j,2*a+1,1,c)}}
let grad=ctx.createLinearGradient(0,0,0,58);grad.addColorStop(0,sky);grad.addColorStop(1,haze);rect(0,0,360,91,grad)
disk(237,30,13,'#fff4c4')
for(let k=0;k<8;k++){let x=(k*97+t*1.8)%420-45,y=6+k*13%26;for(let j=0;j<4;j++)rect(x+j*6,y-j%3*2,24-j*4,2,'#fffbe4aa')}
for(let x=0;x<360;x++){for(let i=0;i<2;i++){let h=35+11*i+Math.sin(x*.042+i)*8+Math.cos(x*.12)*3+Math.sin(x*1.2);rect(x,h,1,60,i?m2:m1)}}
rect(0,54,360,37,lake)
for(let k=0;k<85;k++)rect((k*61+t*3)%360,55+k*13%25,3+k%10,1,'#ffeaca66')
for(let k=0;k<11;k++)rect(226+Math.sin(k*23+t)*6,54+k*2,8+k,1,'#fff0c594')
for(let x=0;x<360;x++){let y=76-13*((x-180)/180)**2+Math.sin(x*.07)*2;rect(x,y,1,26,tree);rect(x,y+3,1,24,lawn)}
function oak(x,y,r){rect(x-2,y-28,5,30,'#583e45');disk(x,y-27,r,tree);disk(x-r*.55,y-25,r*.7,tree);disk(x+r*.48,y-28,r*.7,leaf);disk(x-3,y-33,r*.8,leaf);disk(x-7,y-36,r*.46,'#ffefab55')}
for(let i=0;i<6;i++){oak(i*17,70+i%3,14+i%3);oak(360-i*15,69+i%3,17-i%4)}
rect(83,51,37,21,'#ffe2a5');rect(111,36,5,15,'#84453f')
for(let i=0;i<14;i++)rect(91-i,38+i,21+i*2,1,i%4?'#b74839':'#e17244')
rect(82,52,39,3,'#be754d');rect(98,59,7,13,'#774448')
for(let x of [87,109]){rect(x,58,7,8,'#6e5050');rect(x+1,59,5,5,'#ffcc51')}
for(let i=0;i<20;i++)rect(99+i*2,72+i,8+i,1,'#e9c68b')
for(let i=0;i<125;i++){let x=i*83%360,y=81+i*37%10;rect(x,y,2,1,i%3?tree:'#fff6c7')}
for(let i=0;i<4;i++){let x=148+i*11,y=19+i%3*4;rect(x,y,2,1,'#364459');rect(x+2,y+1,2,1,'#364459');rect(x+4,y,2,1,'#364459')}
rect(169,78,23,2,'#29344875')
const sprite=['   hhhh  ','  hhhhhh ','  hhsss  ','  hssds  ','   ssss  ','  rrrrr  ',' rrrryrr ',' srrryrs ','  rrrrr  ','  dd dd  ','  dd dd  ','  dd ddd ']
ctx.save();ctx.translate(180,78);ctx.scale(Math.min(1,.42+age*.04),Math.min(1,.42+age*.04));ctx.translate(-180,-78);sprite.forEach((s,i)=>[...s].forEach((c,j)=>{if(c!=' ')rect(171+j*2,54+i*2,2,2,{h:age>=60?'#f7ece0':'#3e2c3c',s:'#ffcb98',d:'#273447',r:'#d94b36',y:'#ffd648'}[c])}))
ctx.restore();if(n%4!==1)for(let i=0;i<30;i++)rect((i*53+t*8)%360,(i*29+t*6)%91,2,1,n%4===3?'white':leaf)
}
