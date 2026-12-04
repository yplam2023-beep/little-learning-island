// Original cut-paper landscapes, drawn locally at the display's pixel density.
export function illustrate(canvas,kind){
 const w=kind==='island'?900:420,h=kind==='island'?260:185
 const d=Math.min(window.devicePixelRatio||1,2)
 canvas.width=w*d;canvas.height=h*d
 const c=canvas.getContext('2d');if(!c)return
 c.scale(d,d)
 function shape(points,fill){c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
 function oval(x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
 function box(x,y,width,height,color){c.fillStyle=color;c.fillRect(x,y,width,height)}
 function line(x,y,X,Y,color,width){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 function tree(x,y,s){box(x-2*s,y-25*s,4*s,26*s,'#765b42');shape([[x-13*s,y-10*s],[x,y-45*s],[x+13*s,y-10*s]],'#416d5b');shape([[x,y-45*s],[x+13*s,y-10*s],[x,y-10*s]],'#528368')}
 function cloud(x,y,s){for(const [dx,dy,r] of [[-17,1,14],[0,-5,20],[21,2,13]])oval(x+dx*s,y+dy*s,r*s,8*s,'#fffae9')}
 function bloom(x,y,s){line(x,y,x,y+36*s,'#517246',3*s);oval(x+5*s,y+23*s,6*s,3*s,'#6e8d4c');for(let i=0;i<10;i++){let a=i*Math.PI/5;oval(x+Math.cos(a)*9*s,y+Math.sin(a)*9*s,5*s,5*s,'#e9ac46')}oval(x,y,6*s,6*s,'#784d34')}
 if(kind==='island'){
 box(0,0,w,h,'#e9efdb');oval(760,64,43,43,'#ffdc92');cloud(525,48,1.2);cloud(820,86,.9)
 oval(730,273,360,150,'#b6cfad');oval(500,302,270,110,'#cbd8ae');oval(980,255,328,112,'#87ac8d')
 shape([[590,260],[652,211],[723,191],[696,194],[625,212],[536,260]],'#f4db9e')
 for(const [x,y,s] of [[785,200,.9],[810,215,1.3],[852,190,.8],[578,210,.6],[883,230,1.4]])tree(x,y,s)
 oval(666,70,29,32,'#c96a50');oval(666,70,17,32,'#f3ae6c');oval(666,70,6,32,'#f9c987');line(652,94,661,113,'#886647',1.4);line(680,94,672,113,'#886647',1.4);box(660,111,13,9,'#845d41')
 }else{
 const sky={rocket:'#dfebdf',shop:'#f6ded1',press:'#f6e9bd'}[kind]||'#dfebdf';box(0,0,w,h,sky);cloud(70,43,.85);cloud(349,65,.7)
 oval(355,207,206,69,kind==='shop'?'#d9aa95':'#bcc7a2');oval(65,212,198,74,kind==='shop'?'#c4a68e':'#95ad86')
 if(kind==='rocket'){
 line(201,66,201,43,'#665f55',3);oval(201,41,6,6,'#d29755')
 box(174,59,54,42,'#78a7a0');box(179,65,44,26,'#ecedd0')
 oval(190,77,3,4,'#355453');oval(211,77,3,4,'#355453');line(199,84,204,84,'#9f7858',2)
 box(183,104,37,33,'#649591');box(185,138,9,13,'#4a6d6f');box(209,138,9,13,'#4a6d6f')
 line(182,113,170,124,'#649591',7);line(218,114,232,104,'#649591',7)
 c.save();c.translate(249,99);c.rotate(.15);box(-17,-24,34,48,'#fff1c9')
 for(const [x,y,tone] of [[-6,-13,'#e1ac66'],[7,-3,'#cc8e99'],[-5,10,'#8eada1']])bloom(x,y,.25)
 c.restore();tree(83,164,.7);tree(342,169,.8)
 }else if(kind==='shop'){
 box(146,68,138,89,'#d7a565');box(154,79,122,60,'#75614e');box(147,137,137,16,'#b97c52')
 for(let i=0;i<8;i++){const x=136+i*19;shape([[x+9,53],[x+25,53],[x+19,80],[x,80]],i%2?'#f9e2b9':'#bd6b56');oval(x+9,80,10,6,i%2?'#f9e2b9':'#bd6b56')}
 for(let i=0;i<5;i++){const x=166+i*23;box(x-3,109,6,8,'#f2d6a5');oval(x,123,8,10,['#8baf99','#d39783','#deb663'][i%3]);box(x-4,106,8,4,'#9d784e')}tree(72,162,.8)
 }else if(kind==='word-math'){
 c.save();c.translate(209,99);c.rotate(-.08)
 box(-64,-42,128,86,'#c08d68');box(-60,-39,120,78,'#fff0cd')
 box(-4,-39,3,78,'#cbb595');for(let i=0;i<3;i++)box(-48,-24+i*13,34,5,'#9bb7a0')
 box(9,-21,33,9,'#92bbb0');box(9,0,17,9,'#d6a35d');box(27,0,15,9,'#bc8974')
 c.restore();tree(83,162,.7)
 }else if(kind==='detective'){
 c.save();c.translate(200,102);c.rotate(-.12);box(-51,-46,97,86,'#fff4d9')
 for(let i=0;i<4;i++)box(-38,-27+i*14,68,3,'#b8bca1')
 c.restore();line(234,107,264,139,'#996941',11);oval(219,91,29,29,'#587c70');oval(219,91,23,23,'#d3e6d5')
 line(205,89,215,80,'#f8fbec',4);tree(79,163,.8)
 }else{
 c.save();c.translate(199,102);c.rotate(-.13);box(-53,-46,110,88,'#ba9e71');box(-56,-50,110,88,'#fff8dd');box(-46,-39,89,12,'#657858');box(-45,-18,31,29,'#cdd5a5');for(let i=0;i<5;i++)box(-6,-17+i*7,48,2,'#b5ad91');box(-44,21,85,2,'#b5ad91');c.restore()
 bloom(286,87,1.5);bloom(306,115,.9);bloom(103,128,.75)
 }}
 let seed=99;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let i=0;i<w*h/75;i++){c.fillStyle=rand()>.5?'rgba(90,68,39,.055)':'rgba(255,255,240,.16)';c.fillRect(rand()*w,rand()*h,1.4,1.2)}
}
