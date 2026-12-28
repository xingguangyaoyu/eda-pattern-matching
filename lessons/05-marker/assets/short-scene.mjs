import {ids,layers,initial} from './engine.mjs';
import {mint,gold,red,dim,box,line,text} from './plot.mjs';
import {pose,labelOf,diff,inspect} from './short-model.mjs';
import {ease} from './svg.mjs';
export const dx=19.5,dy=18,X=x=>36+x*dx,Y=y=>320-y*dy;
const violet='#beafff',ink='#0b2132',light='#d7e8f8';
const color=i=>i===3?violet:i===4?gold:mint;
const A=(str,alpha)=>'<g opacity="'+alpha+'">'+str+'</g>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const lab=(x,y,w,str,c=gold)=>box(x-w/2,y-14,w,28,c)+text(x,y,str,ink,15);
const keyPair=q=>q.shapes.slice().sort().join('–');
export function background(){
 let out='';
 for(let j=0;j<=24;j++){
  out+=line(X(j),Y(0),X(j),Y(16),j%4?'#21394e':'#365169');
  if(j%2===0)out+=text(X(j),340,j,dim,13);
 }
 for(let i=0;i<=16;i++){
  out+=line(X(0),Y(i),X(24),Y(i),i%2?'#21394e':'#365169');
  if(i%2===0)out+=text(15,Y(i),i,dim,13);
 }
 return out+box(519,18,287,324,'#18354b');
}
const headings=[['短边','Short side'],['水平间距','Spacing'],['同层组合','Same layer'],['扫描事件','Sweep'],['违规标记','Markers']];
export function facts(m,slot,T,p=pose(m,slot,1)){
 const {ch}=m,{result:r,key,state:s,event}=p,measure=r.widths[0],g=r.pairs[0];
 const active=r.events[event];
 const groups=[
  [['尺寸','Size'],['取短边','Short side'],['对下限','Compare']],
  [['纵向投影','Project Y'],['水平距离','Gap X'],['判断','Classify']],
  [['分层','Group'],['去重','Deduplicate'],['枚举','Pairs']],
  [['排事件','Sort'],['更新集合','Update'],['测间距','Measure']],
  [['写入','Record'],['比较变化','Compare'],['重新检查','Recheck']]
 ];
 const eq=['min('+s.rects[0][2]+', '+s.rects[0][3]+') = '+measure.value,
  g?.value==null?T('无正重叠 · 跳过','No overlap · skip'):'g = '+g.value+'   /   min '+s.space,
  'M1   3 × 2 ÷ 2 = 3',active?'Y = '+active.y+'   '+(active.enter?'+':'−')+active.id:'O(n log n + k)',
  r.w+' + '+r.p+' = '+r.markers.length][ch];
 const at=[['start','marker'].includes(key)?0:['minimum','horizontal','liveA'].includes(key)?1:2,
  ['pair','projection','interval','livePair'].includes(key)?0:['distance','zero','cross'].includes(key)?1:2,
  key==='matrix'?1:['three','formula'].includes(key)?2:0,event<0?0:event===5?2:1,
  ['emitRows','fieldsD','fieldsAB'].includes(key)?0:['repair','scopeEnd','liveRecord'].includes(key)?2:1][ch];
 return {heading:T(...headings[ch]),eq,steps:groups[ch].map(a=>T(...a)),at};
}
function widthPanel(p,T){
 const [,,w,h]=p.state.rects[0],r=p.result.widths[0],bad=r.value<r.limit;
 const bar=(n,y,c,k)=>text(555,y+1,k,light,15)+box(581,y-9,161,18,'#0d2537')+
  box(581,y-9,161*n/range,18,c)+text(770,y,n,c,17);
 const range=Math.max(9,w,h,r.limit);
 return text(662,50,T('测量短边','Short side'),mint,19)+
  bar(w,105,mint,T('宽','W'))+bar(h,150,violet,T('高','H'))+
  line(581+161*r.limit/range,80,581+161*r.limit/range,176,gold,2,'stroke-dasharray="4 3"')+
  text(662,197,T('下限 ','Limit ')+r.limit,gold)+text(662,241,'min('+w+', '+h+') = '+r.value,light,19)+
  lab(662,292,198,bad?T('宽度违规','Too thin')+'  '+r.value+' &lt; '+r.limit:T('通过','Pass')+'  '+r.value+' ≥ '+r.limit,bad?red:mint);
}
function projection(p,T){
 const [a,b]=p.state.rects,v=p.result.pairs[0],top=Math.min(a[1]+a[3],b[1]+b[3]),low=Math.max(a[1],b[1]);
 const [l,r]=a[0]<=b[0]?[a,b]:[b,a];
 const ok=v.value==null||v.value>=v.limit;
 let out=text(662,45,T('先检查纵向投影','Vertical overlap'),mint,18);
 [a,b].forEach((t,i)=>{
  const x=605+110*i;
  out+=box(x-9,75,18,96,'#102537')+box(x-9,171-6*(t[1]+t[3]),18,t[3]*6,i?violet:mint)+text(x,187,ids[i],light,14);
 });
 for(const y of [low,top])out+=line(560,171-6*y,766,171-6*y,gold,1.6,'stroke-dasharray="4 3"');
 out+=text(662,216,'ΔY = '+top+' − '+low+' = '+(top-low),gold,17);
 out+=text(662,253,v.value==null?T('不测水平距离','Skip horizontal check'):'max(0, '+r[0]+' − '+(l[0]+l[2])+') = '+v.value,light,16);
 return out+lab(662,299,188,v.value==null?T('跳过 · 空值','Skip · null'):'A–B   '+v.value+(ok?' ≥ ':' &lt; ')+v.limit,ok?mint:red);
}
function pairsPanel(p,T,scan){
 const {result:r,event,t,key}=p;
 const e=r.events[event];
 const pairs=r.pairs.slice(0,3);
 const rows=['A','B','D'];
 let out=text(662,44,scan?T('扫描线 · M1','Sweep · M1'):T('候选矩阵 · M1','Pair matrix · M1'),mint,18);
 const pos=i=>605+i*66;
 for(let i=0;i<3;i++){
  out+=text(pos(i),78,rows[i],dim,15)+text(552,110+36*i,rows[i],dim,15);
  for(let j=0;j<3;j++){
   const name=rows[i]+'–'+rows[j],idx=pairs.findIndex(q=>keyPair(q)===name),v=pairs[idx];
   const checked=v&&(scan?e?.pairs.includes(name):key!=='matrix'||t*3>=idx);
   const skip=v&&v.value==null;
   const c=!v?'#142c40':checked?(skip?dim:v.value<v.limit?red:mint):'#33546b';
   const str=!v?'·':checked?(skip?'∅':v.value):scan&&event===5?'∅':'…';
   out+=box(pos(j)-29,95+36*i,58,30,c)+text(pos(j),110+36*i,str,checked?ink:dim,15);
  }
 }
 if(scan){
  const act=e?.active.join(' ')||'∅',count=e?.pairs.length||0;
  out+=text(662,224,e?'Y = '+e.y+'    '+(e.enter?'+':'−')+e.id:T('按高度排序','Sort by height'),gold,18);
  out+=text(662,260,T('活动集合 ','Active ')+'{ '+act+' }',light,16);
  out+=text(662,304,T('比较 ','Compared ')+count+' / 3',mint,20);
 }else{
  out+=text(662,226,T('上三角 · 只算一次','Upper triangle only'),gold);
  out+=text(662,265,'n(n − 1) / 2',light,18);
  out+=text(662,306,key==='formula'?'100 → 4,950':'3 → 3',mint,21);
 }
 return out;
}
export function changes(p,m){
 const {key}=p;
 let prev;
 if(m.prefix&&m.s.feedback&&key===m.keys[0])prev=m.s.feedback.previous;
 else if(key==='identity')prev=inspect(initial());
 else if(['shrink','exact','height','restore','right','zero','high','diagonal','oneStep','twoSteps','repair'].includes(key)){
  const slot=m.keys.indexOf(key);
  if(slot>0)prev=pose(m,slot-1,1).result;
 }
 return prev?diff(prev,p.result):{added:[],gone:[]};
}
function report(p,m,T){
 const {result:r,key}=p,delta=changes(p,m);
 let out=text(662,47,T('当前标记','Markers')+'   '+r.markers.length,mint,19);
 if(!r.markers.length)out+=text(662,116,T('✓ 本课检查通过','✓ Checks pass'),mint,18);
 const keyNow=key.startsWith('missing')?m.keys[p.slot-1]:key;
 const current=r.markers.findIndex(q=>'mark'+q.shapes.slice().sort().join('')===keyNow);
 const start=Math.max(0,current-3);
 for(const [i,q] of r.markers.slice(start,start+4).entries()){
  const selected=key==='fieldsD'&&i===0||key==='fieldsAB'&&i===1||current===start+i;
  const y=90+i*40;
  out+=box(533,y-17,259,34,selected?'#64403e':'#10283d')+
   text(568,y,q.type,red,14)+text(618,y,q.layer,dim,13)+text(681,y,labelOf(q),'white',15)+text(753,y,q.value+' &lt; '+q.limit,gold,15);
 }
 if(r.markers.length>4)out+=text(662,244,(start+1)+'–'+(start+4)+' / '+r.markers.length,light,13);
 const names=a=>a.map(labelOf).slice(0,3).join('  ');
 out+=text(662,274,delta.gone.length?T('消除 ','Cleared ')+names(delta.gone):T('宽度 ','Width ')+r.w,mint,16);
 return out+text(662,309,delta.added.length?T('新增 ','New ')+names(delta.added):T('间距 ','Spacing ')+r.p,delta.added.length?red:gold,16);
}
function sweepArt(p){
 const {result:r,event,t,key}=p;
 if(event<0)return '';
 const now=r.events[event],prev=r.events[event-1];
 const u=key==='leaveAll'?(event===4?t/.46:(t-.46)/.54):t;
 const y=key==='dense'||key==='cost'||/^(pairs|new|worst)/.test(key)?now.y:(prev?.y||0)+(now.y-(prev?.y||0))*ease(u*4);
 return line(X(0),Y(y),X(24),Y(y),gold,3)+dot(X(0),Y(y),5,gold);
}
export function scene(p,m,slot,focus,t=1,T=(a,b)=>a){
 const {n,moving:rs,result:r,key,event}=p;
 const scan=m.ch===3&&slot>=m.prefix;
 const pairOnly=m.ch===1;
 const isReport=m.ch===4||slot<m.prefix;
 let out=isReport?report(p,m,T):m.ch===0?widthPanel(p,T):pairOnly?projection(p,T):pairsPanel(p,T,scan);
 let marks='';
 if(pairOnly){
  const [a,b]=rs,lo=Math.max(a[1],b[1]),hi=Math.min(a[1]+a[3],b[1]+b[3]);
  [a,b].forEach((v,i)=>{
   const y=Y(v[1]+v[3]),w=key==='projection'?ease(t*2.4-i):1;
   out+=A(box(X(0),y,24*dx*w,v[3]*dy,i?violet:mint),.12)+line(26+6*i,y,26+6*i,Y(v[1]),i?violet:mint,4);
  });
  if(hi>=lo)out+=A(box(X(0),Y(hi)-1,dx*24,Math.max(3,(hi-lo)*dy),gold),.18);
 }
 const active=r.events[event]?.active||[];
 const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>Number(a===focus)-Number(b===focus));
 for(const i of order){
  const [a,b,w,h]=rs[i],x=X(a),y=Y(b+h),W=w*dx,H=h*dy,c=color(i);
  const bad=r.widths[i].value<r.widths[i].limit;
  const chosen=focus===i,hot=scan?active.includes(ids[i]):
   ['grouping','events'].includes(key)?Math.min(2,Math.floor(t*3))===(i<3?0:i-2):false;
  const edge=bad?red:chosen?'white':c;
  out+='<g data-piece="'+i+'" transform="translate('+x+' '+y+')">'+
   box(0,0,W,H,c,'fill-opacity="'+(hot?.74:.32)+'" stroke="'+edge+'" stroke-width="'+(chosen||bad?3:2)+'"');
  if(i>=3)for(let l=5;l<W;l+=10)out+=A(line(l,3,l,H-3,c,1.2,'pointer-events="none"'),.5);
  const labelX=i===0&&n===5&&W>=100?W-23:W/2;
  out+=text(labelX,H/2,ids[i],hot?ink:'white',W<26?16:21);
  if(W>85&&H>=50)out+=text(20,13,layers[i],hot?ink:c,13);
  if(m.ch===0&&W>68&&H>=54)out+=text(W/2,H/2+18,rWidth(p,i),light,14);
  if(chosen)out+=box(W-6,H/2-10,12,20,'white','stroke="'+ink+'" data-resize="'+i+'"')+
   box(W/2-10,-6,20,12,'white','stroke="'+ink+'" data-height="'+i+'"');
  out+='</g>';
  if(m.ch===0||bad){
   const horizontal=w<=h,progress=key==='minimum'?ease(t*2):1;
   marks+=line(x,y,x+(horizontal?W*progress:0),y+(horizontal?0:H*progress),bad?red:gold,5);
   const side=r.widths[i].value;
   marks+=lab(Math.min(452,Math.max(81,x+W/2)),y<56?y+H+18:y-19,82,ids[i]+'  '+side+(bad?' ✗':' ✓'),bad?red:gold);
  }
 }
 for(const q of r.pairs){
  const [i,j]=q.shapes.map(id=>ids.indexOf(id)),bad=q.value!=null&&q.value<q.limit;
  if(q.value==null||scan&&!r.events[event]?.pairs.includes(keyPair(q)))continue;
  const selected=key==='three'&&r.pairs[Math.min(2,Math.floor(t*3))]===q;
  if(!pairOnly&&!bad&&!selected)continue;
  const a=rs[i],b=rs[j],left=X(a[0]+a[2]),right=X(b[0]),mid=(left+right)/2;
  const yy=Y((Math.max(a[1],b[1])+Math.min(a[1]+a[3],b[1]+b[3]))/2);
  const c=bad?red:gold;
  marks+=line(left,yy,right,yy,c,4)+line(left,yy-9,left,yy+9,c,2)+line(right,yy-9,right,yy+9,c,2);
  const bx=Math.min(465,Math.max(78,mid)),by=yy>76?yy-(j===2?52:44):yy+45;
  marks+=line(mid,yy,bx,by,c,1.5,'stroke-dasharray="4 3"')+lab(bx,by,76,labelOf(q)+' '+q.value,c);
 }
 if(scan)marks+=sweepArt(p);
 return out+'<g pointer-events="none">'+marks+'</g>';
}
function rWidth(p,i){return p.state.rects[i].slice(2).join(' × ')}
