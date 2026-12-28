// Rectangles are [x, y, width, height] in database units, bottom-left origin.
export const ids=['A','B','D','C','V'],layers=['M1','M1','M1','M2','VIA'];
export const initial=()=>({rects:[[2,2,8,4],[11,2,4,3],[18,2,1,6],[4,8,10,4],[5,3,2,2]],width:3,space:2});
export const examples=[initial(),initial(),initial(),initial()];
examples[1].rects[2][2]=3;
examples[2].rects[1][0]=12;
examples[3].rects[2][2]=3;examples[3].rects[1][0]=12;
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,Math.round(v)));
export function edit(s,i,x,y,resize=false){
 const r=s.rects[i];
 if(resize){r[2]=clamp(x,1,24-r[0]);return}
 r[0]=clamp(x,0,24-r[2]);r[1]=clamp(y,0,16-r[3]);
}
// Sweep only M1. Process ending intervals before starting intervals at
// equal Y, so boundary contact is not mistaken for a positive projection.
export function sweep(rects){
 const events=rects.slice(0,3).flatMap((r,i)=>[{y:r[1],i,enter:true},{y:r[1]+r[3],i,enter:false}]);
 events.sort((a,b)=>a.y-b.y||Number(a.enter)-Number(b.enter)||a.i-b.i);
 const active=new Set(),pairs=[];
 return events.map(({y,i,enter})=>{
  const id=ids[i];
  if(enter){
   for(const prev of active)pairs.push([prev,id].sort().join('–'));
   active.add(id);
  }else active.delete(id);
  return {y,enter,id,active:[...active],pairs:[...pairs]};
 });
}
export function solve(s){
 const {rects}=s;
 const widths=rects.map((r,i)=>({type:'width',layer:layers[i],shapes:[ids[i]],value:Math.min(r[2],r[3]),limit:i<3?s.width:i===3?3:2}));
 const pairs=[];
 for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
  if(layers[i]!==layers[j]||layers[i]==='VIA')continue;
  const [l,r]=rects[i][0]<=rects[j][0]?[i,j]:[j,i];
  const a=rects[l],b=rects[r],bottom=Math.max(a[1],b[1]),top=Math.min(a[1]+a[3],b[1]+b[3]);
  const value=top<=bottom?null:Math.max(0,b[0]-a[0]-a[2]);
  pairs.push({type:'space',layer:layers[l],shapes:[ids[l],ids[r]],value,limit:s.space});
 }
 const hits=a=>a.filter(v=>v.value!==null&&v.value<v.limit);
 const w=hits(widths),p=hits(pairs);
 return {events:sweep(rects),widths,pairs,w:w.length,p:p.length,markers:w.concat(p)};
}
export function sequence(s,m){
 const d=m.widths[2].value,g=m.pairs[0].value,n=m.markers.length;
 return [
 ['intro','layers','puzzle','pipeline','tuple','group','via','threshold'],
 ['thin','minProof','aWidth','bWidth','dRule','thin'+d,d<s.width?'dFail':d===s.width?'dEqual':'dPass','strict','remaining','complexityW','w'+m.w],
 ['project','bottom','top','boundary',...(g===null?['skip','skippedMath']:['order','subtract','gap'+g,!g?'touch':g<s.space?'fail':g===s.space?'equal':'pass']),'distinction'],
 ['enumerate','noDuplicate','pairs','inspectAD','inspectBD','s'+m.p,'pairCount','sweep','eventOrder','worst'],
 ['emit',...(n?['record','fields','shapeIds','deficit']:['none','zeroAudit']),'disjoint','all'+n],
 [m.w&&m.p?'both':m.w?'widths':m.p?'spaces':'none','identity','compareKeys','incremental','resize','why','scope','all'+n]
 ];
}
