import {ids,initial,solve} from './engine.mjs';
export const titles=[
 ['短边与宽度标记','Width and markers'],['间距与投影','Gaps and projections'],['分层与候选对','Layers and pairs'],['扫描线与活动集合','Sweep and active set'],['标记与修复','Report and repair']
];
export const master=[
 ['start','marker','minimum','horizontal','shrink','exact','height','restore'],
 ['pair','projection','interval','distance','right','zero','cross','high','distinguish','diagonal'],
 ['addD','addC','addV','grouping','matrix','three','formula'],
 ['scanIntro','events','enterA','enterD','leaveA','enterB','leaveAll','cost','dense'],
 ['emitRows','fieldsD','fieldsAB','oneStep','twoSteps','identity','repair','scopeEnd']
];
export const presets=()=>titles.map(()=>initial());
export const timeline=models=>models.flatMap(({keys},ch)=>keys.map((key,slot)=>({key,slot,ch})));
export const duration=(ms,meta)=>timeline(ms).reduce((sum,q)=>sum+meta.clips[q.key][1]/meta.rate,0);
export const labelOf=q=>q.shapes.join('–');
export const identity=q=>[q.type,q.layer,...q.shapes.slice().sort()].join('/');
export function diff(a,b){
 const unmatched=(l,r)=>l.filter(q=>!r.some(o=>identity(q)===identity(o)));
 return {gone:unmatched(a.markers,b.markers),added:unmatched(b.markers,a.markers)};
}
export function feedback(a,b){
 const {gone,added}=diff(a,b),has=(rows,ab)=>rows.some(q=>q.shapes.slice().sort().join('')===ab);
 if(a.pairs[0]?.value!=null&&b.pairs[0]?.value==null&&!added.length)return 'noOverlap';
 if(!b.markers.length)return 'clear';
 if(gone.length===1&&added.length===1){
  if(has(gone,'AB')&&has(added,'BD'))return 'switched';
  if(has(gone,'BD')&&has(added,'AB'))return 'switchedBack';
 }
 if(gone.length&&added.length)return 'changed';
 if(added.length)return has(added,'BD')?'bdNew':'more';
 if(gone.length){
  if(has(gone,'AB')&&b.pairs[0]?.value!=null)return 'abFixed';
  if(has(gone,'BD'))return 'bdFixed';
  if(gone.length===1&&gone[0].type==='width')return 'fixedWidth';
  return 'less';
 }
 return 'same';
}
export function inspect(s,n=5){
 return solve({...s,rects:s.rects.slice(0,n)});
}
export const gapKey=p=>p.value==null?'skip':!p.value?'touch':p.value<p.limit?'fail':p.value===p.limit?'equal':'pass';
const shortKey=(q,id)=>id+(q.value<q.limit?'Fail':q.value===q.limit?'Equal':id==='a'?'Good':'Pass');
function adaptive(s,ch){
 const m=inspect(s,[1,2,5,5,5][ch]),p=m.pairs[0];
 if(ch===0)return ['liveA','tuple','minProof',shortKey(m.widths[0],'a'),'strict','all'+m.w];
 if(ch===1)return ['livePair','projection','bottom','top','boundary',...(p.value==null?['skip','skippedMath']:['order','subtract','gap'+p.value,gapKey(p)]),'distinction','all'+m.markers.length];
 if(ch===2)return ['liveLayers',shortKey(m.widths[2],'d'),'via','threshold','complexityW','grouping','matrix','three','formula'];
 if(ch===3)return ['liveScan','events','ties',...m.events.flatMap(e=>e.enter?['in'+e.id,'new'+(e.active.length-1)]:['out'+e.id]),'pairs'+m.events.at(-1).pairs.length,'cost','worst'];
 const findings=m.markers.flatMap(q=>['mark'+q.shapes.slice().sort().join(''),'missing'+(q.limit-q.value)]);
 return ['emitRows',...(m.markers.length?['liveRecord',...findings,'compareKeys']:['none','zeroAudit']),m.w&&m.p?'both':m.w?'widths':m.p?'spaces':'incremental','all'+m.markers.length,'resize','scopeEnd'];
}
export function calculate(s,ch){
 const keys=s.edited?adaptive(s,ch):master[ch].slice();
 let prefix=0;
 if(s.feedback&&s.feedback.ch===ch){
  const f=s.feedback;
  const announce=[f.key];
  if(ch===1&&f.pairChanged&&f.gap!=null)announce.push('gap'+f.gap);
  if(f.count||f.key!=='clear')announce.push('all'+f.count);
  keys.unshift(...announce);prefix=announce.length;
 }
 return {s,ch,keys,prefix};
}
// The authored motions only run on the original demonstration. After a
// gesture the rest of the lesson takes all coordinates from the new snapshot.
const tweens={
 shrink:[0,[2,2,8,4],[2,2,2,4]],exact:[0,[2,2,2,4],[2,2,3,4]],
 height:[0,[2,2,3,4],[2,2,8,2]],restore:[0,[2,2,8,2],[2,2,8,4]],
 right:[1,[11,2,4,3],[12,2,4,3]],zero:[1,[12,2,4,3],[10,2,4,3]],
 cross:[1,[10,2,4,3],[4,2,4,3]],high:[1,[4,2,4,3],[11,6,4,3]],
 diagonal:[1,[11,6,4,3],[11,5,4,3]],addD:[1,[11,5,4,3],[11,2,4,3]],
 scanIntro:[1,[11,2,4,3],[11,6,4,3]],dense:[1,[11,6,4,3],[11,2,4,3]],
 oneStep:[1,[11,2,4,3],[12,2,4,3]],twoSteps:[1,[12,2,4,3],[13,2,4,3]]
};
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function interpolate(a,b,t){return a.map((v,j)=>v+(b[j]-v)*ease(t))}
export function pose(m,slot,t){
 const {s,ch,keys,prefix}=m,key=keys[slot];
 const moving=s.rects.map(r=>r.slice());
 let n=[1,2,5,5,5][ch];
 if(slot<prefix)n=s.feedback.visible;
 if(!s.edited){
  const tr=tweens[key];
  if(tr)moving[tr[0]]=interpolate(tr[1],tr[2],t*1.65);
  if(ch===0){const center=key==='restore'?1-ease(t*1.6):1;moving[0][0]+=6*center;moving[0][1]+=4*center}
  if(key==='distinguish'||ch===3&&!tr)moving[1][1]=6;
  if(key==='addD')n=3;
  if(key==='addC')n=4;
  if(key==='identity'||key==='repair')moving[1][0]=13;
  if(key==='repair'){
   moving[1][0]=interpolate([13],[12],t*3)[0];
   moving[2][2]=interpolate([1],[3],(t-.35)*2.5)[0];
  }
  if(key==='scopeEnd'){moving[1][0]=12;moving[2][2]=3}
 }
 const state={...s,rects:moving.map(r=>r.map(Math.round))},result=inspect(state,n);
 let event=-1;
 if(ch===3&&slot>=prefix){
  event=s.edited?keys.slice(prefix,slot+1).filter(k=>/^(in|out)[ABD]$/.test(k)).length-1:({enterA:0,enterD:1,leaveA:2,enterB:3,leaveAll:t<.46?4:5,cost:5,dense:5})[key]??-1;
  if(event>5)event=5;
 }
 return {n,moving,state,result,event,key,t,slot};
}
export function branch(ch,n,previous,next){
 const before=inspect(previous,n),after=inspect(next,n);
 return {...next,edited:true,feedback:{ch,visible:n,key:feedback(before,after),count:after.markers.length,
  pairChanged:before.pairs[0]?.value!==after.pairs[0]?.value,gap:after.pairs[0]?.value,previous:before}};
}
