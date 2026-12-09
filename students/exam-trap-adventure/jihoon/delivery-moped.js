// Korean delivery moped, drawn as a transparent 4x4 sprite atlas (96px cells).
// Side profile faces right; the game mirrors it for downhill traffic.
window.EXAM_DELIVERY_MOPED={
 cell:96,cols:4,rows:4,anchor:82/96,
 animations:{ride:[0,1,2,3,4,5,6,7],brake:[8,9,10,11,12,13,14,15],idle:[15]},fps:{ride:16,brake:12,idle:1},
 build(){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=384;
 const ctx=sheet.getContext('2d');ctx.imageSmoothingEnabled=false;
 const ink='#34333d',rubber='#292b32',metal='#858e93',cream='#d9d3c6',teal='#437e7c',light='#75a8a0';
 function frame(c,i){
 const braking=i>=8,b=braking?Math.sin(Math.PI*(i-8)/14):0,phase=(i%8)/8*Math.PI*2,bob=braking?0:Math.round(Math.sin(phase*2)*.8);
 const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const P=(pts,col,edge=ink)=>{c.beginPath();pts.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=1.3;c.stroke()}};
 const L=(x,y,X,Y,w,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.lineCap='round';c.strokeStyle=col;c.stroke()};
 const O=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()};
 // Rubber tyres and rotating metal spokes; axle height is fixed across frames.
 for(const x of [22,75]){O(x,71,11,rubber);O(x,71,7,'#60636b');O(x,71,5,'#a4aaa8');for(let k=0;k<3;k++){const a=phase+k*Math.PI*2/3;L(x,71,x+6*Math.cos(a),71+6*Math.sin(a),1.4,'#4e5961')}O(x,71,2,cream)}
 // Wheel arches, swing arm, fork and exhaust.
 L(22,71,46,61,5,metal);L(75,71,67,45,4,ink);L(75,71,68,48,2,metal);
 P([[9,66],[12,57],[20,54],[30,56],[36,64],[29,64],[23,60],[16,63]],teal);
 P([[64,64],[68,57],[76,55],[84,59],[88,66],[82,65],[76,61],[70,64]],teal);
 L(16,69,43,69,5,ink);L(17,68,40,68,3,metal);
 c.save();c.translate(0,bob);
 // Bodywork and flat step-through floor.
 P([[11,52],[17,45],[41,46],[49,56],[59,56],[63,43],[72,44],[76,56],[64,66],[40,65],[29,59],[15,60]],teal);
 P([[17,48],[39,49],[47,56],[33,57],[20,54]],light,null);
 P([[41,61],[64,61],[62,66],[42,66]],'#424751');
 P([[62,44],[68,39],[74,43],[77,51],[69,54],[63,51]],light);
 R(70,44,7,5,cream);R(11,51,5,5,braking?'#ff8469':'#b66a60');
 P([[24,42],[47,42],[51,45],[48,49],[24,48],[20,45]],'#3d3a45');
 L(65,46,61,35,3,ink);L(61,35,56,34,2,metal);L(63,36,68,28,1.5,ink);O(68,27,3,'#697781');
 // Large insulated delivery box attached to rear rack, with lid and reflective stripe.
 L(11,47,28,47,3,metal);
 P([[4,24],[26,24],[29,27],[29,43],[4,43]],'#dba35f');
 R(5,24,23,5,'#ecc18b');R(6,36,22,2,'#f0d5a4');R(7,29,3,13,'#b08058');R(22,28,3,4,'#5f574f');
 R(8,32,13,3,'#8a684e');R(9,32,9,1,'#e8c694');
 // Rider: bent legs rest on floorboard; hips stay on seat while torso reacts to braking.
 const lean=Math.round(b*4),hx=45+lean,hy=19+Math.round(b*2);
 L(43,43,52,51,9,ink);L(43,43,52,51,6,'#565c69');L(52,51,48,61,7,ink);L(52,51,48,61,4,'#686d78');L(48,61,57,61,5,ink);L(49,60,56,60,2,'#b5ada0');
 L(42,43,44+lean,29,14,ink);L(42,43,44+lean,29,11,'#506d76');L(38,37,47+lean,34,2,'#8ca4a5');
 L(45+lean,30,53+lean,36,7,ink);L(45+lean,30,53+lean,36,4,'#668b91');L(53+lean,36,61,35,5,ink);L(53+lean,36,60,35,3,'#9aa6a4');O(61,35,2,'#34333d');
 R(hx-3,hy+5,7,7,'#ba8f7a');
 O(hx,hy,10,ink);O(hx,hy,8.5,'#e4d6bd');P([[hx-6,hy-5],[hx+5,hy-7],[hx+9,hy-2],[hx+9,hy+3],[hx+1,hy+4],[hx-2,hy]],'#505d6c');L(hx+1,hy-4,hx+6,hy-2,1.5,'#b7c6ce');
 L(hx-4,hy+7,hx+2,hy+8,2,ink);
 c.restore();
 }
 for(let i=0;i<16;i++){ctx.save();ctx.translate((i%4)*96,Math.floor(i/4)*96);frame(ctx,i);ctx.restore()}
 const frames=Array.from({length:16},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(sheet,(i%4)*96,Math.floor(i/4)*96,96,96,0,0,96,96);return c});
 return {sheet,frames}
 }
};