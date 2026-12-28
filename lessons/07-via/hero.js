(()=>{
const canvas=document.getElementById('diagram'),c=canvas.getContext('2d')
c.scale(2,2);let target=1,h=1,last=-100
const C='#64e5ff',O='#ffbe5b',V='#b899ff'
function path(points,stroke,fill,w=1){c.beginPath();points.forEach(p=>c.lineTo(...p));if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
function dot([x,y],r,k){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=k;c.fill()}
function draw(t){
 requestAnimationFrame(draw);if(document.getElementById('home').hidden||t-last<32)return
 last=t;t=matchMedia('(prefers-reduced-motion: reduce)').matches?0:t*.001;h+=(target-h)*.1
 c.clearRect(0,0,740,540);c.lineJoin='round'
 let r=-.54*h+Math.sin(t*.4)*.04*h,co=Math.cos(r),sn=Math.sin(r),u=34+4*h
 function p(x,y,z=0){return [375+u*(x*co-y*sn),268-(30-14*h)*(x*sn+y*co)-z*h]}
 const plane=(x,y,w,d,z)=>[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(a=>p(...a,z)),line=(a,b,k,w)=>path([a,b],k,null,w)
 let g=c.createRadialGradient(376,271,5,376,271,319);g.addColorStop(0,'#17587860');g.addColorStop(1,'#0f314100');c.fillStyle=g;c.fillRect(0,0,740,540)
 for(let x=-10;x<=10;x++)for(let y=-10;y<=10;y++)dot(p(x,y,-20),1,'#5694b342')
 function block(x,y,w,d,z,depth,k,top,side,front){
 let a=plane(x,y,w,d,z),b=plane(x,y,w,d,z-depth)
 for(let i of [1,0])path([a[i],a[i+1],b[i+1],b[i]],k,i?side:front,1)
 path(a,k,top,1.5)
 }
 let lift=116+5*Math.sin(t*1.2)
 for(let [z,k,txt] of [[-lift,C,'M1'],[0,O,'VIA'],[lift,V,'M2']]){
 if(z===0){for(let [x,y] of [[-1,-1],[-1,1],[1,1],[1,-1]]){c.setLineDash([5,6]);line(p(x,y,-lift),p(x,y,lift),O+'bc',1.4);c.setLineDash([])}}
 block(-5.7,-4.1,11.4,8.2,z,8,k+'80',z===0?'#ffbd4106':k+'0c',k+'15',k+'1c')
 for(let i=-5;i<=5;i++)line(p(i,-4,z),p(i,4,z),k+'27')
 for(let i=-4;i<=4;i++)line(p(-5.65,i,z),p(5.65,i,z),k+'27')
 if(z!==0){
 let lower=z<0
 block(...(lower?[-5.64,-1.84,11.28,3.68]:[-2,-4,4,8]),z+16,15,k,lower?'#147a9adc':'#6748badb',lower?'#1d6978':'#3c3077',lower?'#12496e':'#493583')
 for(let i=-4;i<=4;i++){
 let m=i*.36,pt=a=>lower?p(a,m,z+17):p(m,a,z+17)
 for(let side of [-1,1]){let a=(lower?5.5:3.9)*side,b=(1.93+.2*(i%3))*side;line(pt(a),pt(b),k+'bb',1.55);dot(pt(b),2.2,k)}
 }
 for(let i=-6;i<=6;i++){let x=i*.25;line(p(x,lower?-1.84:-4,z+4),p(x,lower?-1.84:-4,z+13),k,1.5)}
 c.setLineDash([5,4]);path(plane(-1.66,-1.66,3.32,3.32,z+18),O,'#ffca6414',1.7);c.setLineDash([])
 path(plane(-1,-1,2,2,z+18),O,'#061725b5',1.7)
 }else{
 c.shadowColor='#ffb24e';c.shadowBlur=28
 block(-1,-1,2,2,26,52,O,'#ffd477','#b96725','#e78e30');c.shadowBlur=0
 for(let i=-.9;i<1;i+=.18){line(p(i,-1,22),p(i,-1,-21),'#fff2b7a8',1.4);line(p(1,i,22),p(1,i,-21),'#ffc46a96',1.4)}
 for(let x=-.6;x<.8;x+=.4)for(let y=-.6;y<.8;y+=.4)dot(p(x,y,26),1.7,'#ab581c')
 }
 let end=p(5.7,3.5,z)
 if(h>.25){c.save();c.globalAlpha=(h-.25)/.75;line(end,[647,end[1]],k,1);dot(end,3,k);c.font='bold 16px Consolas';c.fillStyle=k;c.fillText(txt,658,end[1]+5);c.restore()}
 }
 if(h<.9){c.globalAlpha=1-h;c.fillStyle=O;path(plane(-1,-1,2,2,30),O,'#ffb75a');c.globalAlpha=1}
 let pulse=(t*.47)%1;c.shadowColor=O;c.shadowBlur=12;dot(p(1,-1,(2*pulse-1)*lift),4,'#fffce1');c.shadowBlur=0
}
document.getElementById('rotate').onclick=()=>{target=1-target;document.getElementById('rotate').textContent=target?'↘  2D':'↗  2.5D'}
requestAnimationFrame(draw)
})()
