import {board,index} from './board.mjs';
import {ids} from './engine.mjs?v=2';
export const scanning=key=>['sweep','eventOrder','worst'].includes(key);
export const currentShape=(key,t)=>key==='aWidth'?0:key==='bWidth'?1:key==='remaining'?3+index(2,t):
 ['thin','strict','complexityW','minProof'].includes(key)||/^w\d/.test(key)?index(5,t):2;
export const currentPair=(key,t)=>key==='inspectAD'?1:key==='inspectBD'?2:index(3,t);
export function calculation(s,m,q,t,T,drag){
 const {key,ch}=q;
 const name=r=>r.shapes.join('–'),bad=r=>r.value!==null&&r.value<r.limit;
 const term=r=>[name(r)+' '+(r.value??'∅')+(bad(r)?' ✗':''),bad(r)];
 const show=(label,eq,parts,j=index(parts.length,t))=>board(label,eq,parts,j);
 const sum=m.w+' + '+m.p+' = '+m.markers.length;
 if(drag||q.response){
  const j=drag?.i,r=s.rects[j];
  return show(r?ids[j]+' · '+r[2]+' × '+r[3]:T('新结果','Updated'),T('标记 ','Markers ')+sum,
   r?[term(m.widths[j]),...m.pairs.filter(p=>p.shapes.includes(ids[j])).map(term)]:m.pairs.map(term));
 }
 if(ch===0){
  if(key==='tuple')return show(T('矩形','Rectangle'),'(x, y, w, h)',s.rects.slice(0,3).map((r,i)=>ids[i]+' ('+r.join(',')+')'));
  return show(T('按层分组','Group by layer'),'M1 · w ≥ '+s.width+' / g ≥ '+s.space,['M1  A B D','M2  C','VIA  V'],key==='via'?2:index(3,t));
 }
 if(ch===1){
  const j=currentShape(key,t),r=s.rects[j],v=m.widths[j];
  const eq='min('+r[2]+', '+r[3]+') = '+v.value+(bad(v)?' &lt; ':v.value===v.limit?' = ':' > ')+v.limit;
  return show(key==='strict'?T('等于下限也通过','Equality passes'):T('短边','Short side')+' · '+ids[j],key==='complexityW'?'O(n)':eq,
   m.widths.map(v=>[v.shapes[0]+' '+v.value+'/'+v.limit,bad(v)]),j);
 }
 if(scanning(key)){
  const j=index(6,t),e=m.events[j];
  return show('Y = '+e.y+' · {'+e.active.join(',')+'}',key==='worst'?'O(n²) · '+e.pairs.length+' / 3':T('候选 ','Pairs ')+(e.pairs.join('  ')||'∅'),
   m.events.map(r=>(r.enter?'+':'−')+r.id+'@'+r.y),j);
 }
 if(ch===2||ch===3){
  const j=ch===2?0:currentPair(key,t),v=m.pairs[j];
  const [a,b]=v.shapes.map(id=>s.rects[ids.indexOf(id)]);
  const lo=Math.max(a[1],b[1]),hi=Math.min(a[1]+a[3],b[1]+b[3]);
  let eq='max(0, '+b[0]+' − '+(a[0]+a[2])+') = '+v.value;
  if(v.value===null||['project','boundary','distinction'].includes(key))eq='ΔY = '+hi+' − '+lo+' = '+(hi-lo)+(hi<=lo?T(' · 跳过',' · skip'):' > 0');
  if(key==='bottom')eq='max('+a[1]+', '+b[1]+') = '+lo;
  if(key==='top')eq='min('+(a[1]+a[3])+', '+(b[1]+b[3])+') = '+hi;
  if(['noDuplicate','pairCount','enumerate'].includes(key))eq='n(n − 1)/2 = 3';
  return show(name(v)+' · g ≥ '+s.space,eq,m.pairs.map(term),j);
 }
 if(key==='identity')return show(T('教材对照 · B 右移两格','Reference · B + 2'),'2 → 2',['D, A–B','D, B–D']);
 if(ch===4&&m.markers.length&&['record','fields','shapeIds','deficit'].includes(key)){
  const k=key==='fields'?0:index(m.markers.length,t),r=m.markers[k];
  return show(name(r)+' · '+r.type,T('缺口 ','Deficit ')+r.limit+' − '+r.value+' = '+(r.limit-r.value),
   [r.layer,'ID '+name(r),'v '+r.value,'min '+r.limit]);
 }
 return show(T('宽度 + 间距','Width + space'),sum,m.markers.length?m.markers.map(r=>r.type[0].toUpperCase()+' '+name(r)):['∅']);
}
