import {scanning,currentShape,currentPair} from './derivation.mjs?v=2';
import {ids,layers,solve} from './engine.mjs?v=2';
import {grid,dim,label,rect,line,boxHit,handle,ease,mix,select,values,pulse,group,badge} from './svg.mjs?v=2';
export const names=ids.join(''),dx=30,dy=20,initialFocus=1;
const X=x=>52+dx*x,Y=y=>356-dy*y;
export const background=grid(X,Y,16);
export const origin=(s,i)=>s.rects[i].slice();
export const cue=(s,m,old,i)=>{
 const before=solve(old);
 if(s.width!==old.width)return 'w'+m.w;
 if(s.space!==old.space)return 's'+m.p;
 if(i===2&&m.widths[2].value!==before.widths[2].value)return 'thin'+m.widths[2].value;
 if(i<2&&m.pairs[0].value!==before.pairs[0].value)return m.pairs[0].value===null?'skip':'gap'+m.pairs[0].value;
 return 'all'+m.markers.length;
};
export const status=(s,m)=>m.w+' + '+m.p+' = '+m.markers.length;
export function inputs(s,T,i){
 return select('focus',T('图形','Shape'),ids,ids[i])+select('size',T('宽','W'),values(24-s.rects[i][0]),s.rects[i][2])+
 select('width',T('M1 最小宽度','M1 min W'),values(5),s.width)+select('space',T('M1 最小间距','M1 min S'),values(5),s.space);
}
export function change(s,id,v,i){if(id==='size')s.rects[i][2]=v;else s[id]=v}
const red='#ff8c80',gold='#ffdc84',light='#87eddc';
export function frame(s,m,shot,t,i,T){
 const {ch,key,response}=shot,rs=s.rects;
 const current=currentShape(key,t);
 const event=scanning(key)&&!response?m.events[Math.min(5,Math.floor(t*6))]:null;
 const pair=event?null:m.pairs[ch===3?currentPair(key,t):0];
 const selection=response?i:ch===1?current:-1;
 let art='',targets='',pin='',formula='M1  ·  M2  ·  VIA';
 const overlays=[];
 const labels=[];
 function mark(x,y,str,color){
  const w=str.length*11+22;
  const mid=Math.max(w/2+5,Math.min(815-w/2,x));
  const options=Array.from({length:11},(_,i)=>26+i*34);
  const top=options.sort((a,b)=>Math.abs(y-a)-Math.abs(y-b)).find(r=>labels.every(v=>v.r!==r||Math.abs(v.mid-mid)>(v.w+w)/2+4))??y;
  labels.push({r:top,mid,w});
  return (Math.abs(top-y)>18?line(x,y,mid,top,color,1.5,'stroke-dasharray="4 3"'):'')+badge(mid,top,str,color);
 }
 for(const j of ids.map((_,k)=>k).filter(k=>k!==i).concat(i)){
  const [a,b,w,h]=rs[j],x=X(a),y=Y(b+h),W=w*dx,H=h*dy;
  const col=j<3?'#64e2cf':j===3?'#b4a5ff':gold;
  const on=j===selection||ch===0&&key==='intro'&&j===i;
  art+='<g data-block="'+j+'">'+rect(x,y,W,H,col,'fill-opacity=".38" rx="3" stroke="'+col+'" stroke-width="2"');
  if(j===3||j===4)art+=rect(x+2,y+2,W-4,H-4,'url(#stripe)');
  if(on||j===i||event?.active.includes(ids[j]))art+=rect(x-4,y-4,W+8,H+8,'none','stroke="white" stroke-width="2.5" stroke-dasharray="6 4"');
  const mid=x+W/2;
  // Keep the metal name visible even when the via sits over the center.
  const via=rs[4],covered=j<4&&Math.abs(mid-X(via[0]+via[2]/2))<via[2]*dx/2+14&&
   Math.abs(y+H/2-Y(via[1]+via[3]/2))<via[3]*dy/2+14;
  const textX=covered&&W>100?(mid>=X(via[0]+via[2]/2)?x+W-29:x+29):mid;
  art+=label(textX,y+H/2,ids[j],j===4?gold:'white',23,'stroke="#0c222f" stroke-width="4" paint-order="stroke"');
  if(W>96&&textX!==x+29)art+=label(x+23,y+14,layers[j],col,15);
  art+='</g>';
  targets+=boxHit(x,y,W,H,j);
  if(i===j)pin=handle(x+W,y+H/2,j);
  const short=m.widths[j],bad=short.value<short.limit;
  if((ch===1&&j===current)||(ch>=4&&bad)||response&&j===i){
   const color=bad?red:light;
   const xx=w<=h?x+W*ease(t*2):x,yy=w<=h?y:y+H*ease(t*2);
   overlays.push(line(x,y,xx,yy,color,6)+mark(mid,y<76?y+H+20:y-20,ids[j]+' '+short.value+(bad?' < ':' ≥ ')+short.limit,color));
  }
 }
 if(key==='intro'){
  const [a,b,w,h]=rs[[0,1,2,3,4][Math.min(4,Math.floor(t*5))]];
  art+=group(rect(X(a)-5,Y(b+h)-5,w*dx+10,h*dy+10,'none','stroke="#ffda83" stroke-width="4" rx="6"'),.8);
 }
 if(ch===0&&key==='layers'||ch===1&&key==='thin'||ch===4&&key==='emit'){
  const x=X(24*ease(t));art+=line(x,Y(0),x,Y(16),gold,2)+group(rect(x-11,Y(16),11,320,gold),.15);
 }
 if(ch===1){
  const q=m.widths[current],r=rs[current];
  formula=ids[current]+'   min('+r[2]+', '+r[3]+') = '+q.value+(q.value<q.limit?' < ':' ≥ ')+q.limit;
 }
 for(const q of m.pairs){
  const show=(ch===2||ch===3)?q===pair:ch>=4&&q.value!==null&&q.value<q.limit;
  if(!show)continue;
  const [a,b]=q.shapes.map(k=>rs[ids.indexOf(k)]);
  const x=X(a[0]+a[2]),z=X(b[0]),low=Math.max(a[1],b[1]),high=Math.min(a[1]+a[3],b[1]+b[3]);
  const name=q.shapes.join('–'),color=q.value<q.limit?red:gold;
  if(ch<4){
   for(const r of [a,b]){
    const l=X(r[0]),h=Y(r[1]+r[3]);
    art+=group(rect(52,h,Math.max(0,l-52)*ease(t*2),r[3]*dy,light),.16)+line(52,h,52,Y(r[1]),light,3);
   }
   formula=name+'   '+(q.value===null?T('纵向无重叠，跳过','No Y overlap · skip'):'g = '+q.value+(q.value<q.limit?' < ':' ≥ ')+q.limit);
  }
  if(q.value===null)continue;
  const y=Y((low+high)/2);
  if(ch<4)art+=group(rect(52,Y(high),720,(high-low)*dy,gold),.12+.12*pulse(t));
  const middle=(x+z)/2;
  overlays.push(line(x,y,mix(x,z,t*2),y,color,4)+line(x,y-9,x,y+9,color)+line(z,y-9,z,y+9,color)+
    mark(middle,y>80?y-35:y+35,name+' '+q.value,color));
 }
 if(event){
  const y=Y(event.y);
  art+=line(X(0),y,X(24),y,gold,3)+label(29,y+5,event.y,gold,15);
  formula=(event.enter?'+':'−')+event.id+' · '+T('活动集合','Active')+' {'+event.active.join(', ')+'}';
 }
 if(ch>=4)formula='width '+m.w+'  +  space '+m.p+'  =  '+m.markers.length;
 if(ch>=4&&m.markers.length===0)overlays.push(badge(410,67,T('通过 · 0 条标记','PASS · 0 markers'),light));
 art+=overlays.join('');
 return {art,targets:targets+pin,formula:response?status(s,m):formula};
}
