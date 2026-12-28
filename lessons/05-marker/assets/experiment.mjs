import {mint,gold,red,dim,box,line,text,select,range,clamp} from './plot.mjs';
function layout(dense){
 return range(0,23).map(i=>({
  id:String.fromCharCode(65+i),layer:i%3===2?2:1,
  x:dense?i*3:3+(i%6)*12+(i*7%4),y:dense?9+i%3:2+Math.floor(i/6)*8+i%4,
  w:dense?2:[10,4,6,2,9,7,5][i%7],h:4+i%3
 }));
}
export const init=()=>({rects:layout(false),gap:3,preset:'sparse',pick:1});
export function solve(s){
 const rs=s.rects,events=rs.flatMap((r,i)=>[{y:r.y,i,enter:true},{y:r.y+r.h,i,enter:false}]);
 events.sort((a,b)=>a.y-b.y||Number(a.enter)-Number(b.enter)||a.i-b.i);
 const groups=[new Set(),new Set()],pairs=[],hits=[];
 const total=[1,2].reduce((sum,l)=>{const n=rs.filter(r=>r.layer===l).length;return sum+n*(n-1)/2},0);
 function snapshot(e,added){
  return {e,added,active:groups.map(g=>[...g]),pairs:pairs.slice(),hits:hits.slice(),count:pairs.length,total};
 }
 const steps=[snapshot(null,[])];
 for(const e of events){
  const a=rs[e.i],group=groups[a.layer-1],added=[];
  if(e.enter){
   for(const j of group){
    const b=rs[j],g=Math.max(0,a.x-b.x-b.w,b.x-a.x-a.w);
    const p={i:e.i,j,g,fail:g<s.gap};
    pairs.push(p);added.push(p);if(p.fail)hits.push(p);
   }
   group.add(e.i);
  }else group.delete(e.i);
  steps.push(snapshot(e,added));
 }
 return steps;
}
export function setup($,T,lang){
 document.documentElement.classList.add('pattern');
 document.documentElement.lang=T('zh-CN','en-US');
 document.title=T('进阶实验 · 扫描线','Advanced lab · Sweep line')+' · Layout Lab';
 for(const el of document.querySelectorAll('[data-en]')){
  el.dataset.zh??=el.textContent;
  el.textContent=T(el.dataset.zh,el.dataset.en);
 }
 $('home').href=document.querySelector('.brand').href='./?lang='+lang;
 $('lang').textContent=T('English','中文');
 $('lang').lang=T('en','zh-CN');
 $('diagram').setAttribute('aria-label',T('交互式扫描线演示','Interactive sweep line diagram'));
 $('position').setAttribute('aria-label',T('推演进度','Sweep progress'));
 $('topic').textContent=T('扫描线   /   24 个矩形','SWEEP LINE   /   24 SHAPES');
 $('heading').textContent=T('扫描线能少算多少次？','How many checks can we skip?');
 $('tip').textContent=T('拖动矩形，观察活动集合和违规对怎样变化。金线从下往上扫，绿色为 M1，紫色为 M2，红框表示已发现的间距问题。','Drag a rectangle to change the active sets and violations. The gold line sweeps upward. Green shapes are on M1 and purple shapes are on M2. Red outlines mark spacing violations.');
 $('exercise').innerHTML=T('<b>试一试</b>　把进度拖到末尾，切换“分散”和“密集”，比较两次筛选掉的对数。密集案例所有矩形共享一段纵向区间，扫描线无法省去任何同层比较。<br>实验只统计同层水平间距检查。16 个 M1 图形和 8 个 M2 图形共 120 + 28 = 148 对。扫描需要先排序，时间为 O(n log n + k)，其中 k 是通过纵向筛选的对数。动画保留了每步快照，额外绘图开销未计入。',
 '<b>Try it.</b> Finish the sweep, then switch between Sparse and Dense. How many pairs did the sweep skip in each layout? In the dense layout, all shapes overlap vertically, so every same-layer pair needs a check.<br>We only check horizontal gaps on the same layer. The 16 shapes on M1 and 8 on M2 give 120 + 28 = 148 pairs. Sorting and sweeping take O(n log n + k) time, where k counts pairs that overlap vertically. This excludes the cost of saving and drawing each animation frame.');
}
export function change(s,k,v,n){
 if(k==='preset'){s.preset=v;s.rects=layout(v==='dense')}
 if(k==='gap')s.gap=+v;
 return n;
}
const X=x=>40+10*x,Y=y=>382-10*y;
export function move(s,old,i,dx,dy,n){
 const r=s.rects[i],base=old.rects[i];
 r.x=clamp(base.x+Math.round(dx/10),0,76-r.w);
 r.y=clamp(base.y-Math.round(dy/10),0,36-r.h);
 s.preview=[clamp(base.x+dx/10,0,76-r.w),clamp(base.y-dy/10,0,36-r.h)];
 s.pick=i;return n;
}
export function draw(s,frames,n,T=zh=>zh){
 const f=frames[n],end=frames.at(-1),rs=s.rects,{e,active,added,hits,total}=f;
 const id=j=>rs[j].id;
 const bad=new Set(hits.flatMap(p=>[p.i,p.j]));
 let svg='';
 for(let j=0;j<=36;j+=4)svg+=line(X(0),Y(j),X(76),Y(j),'#27465e')+text(18,Y(j),j,dim,13);
 for(let j=0;j<=76;j+=4)svg+=line(X(j),Y(0),X(j),Y(36),'#27465e');
 const order=rs.map((_,i)=>i).filter(i=>i!==s.pick).concat(s.pick);
 for(const j of order){
  const r=rs[j],on=active[r.layer-1].includes(j),color=r.layer===1?mint:'#c2a7ff';
  const [px,py]=j===s.pick&&s.preview?s.preview:[r.x,r.y];
  const x=X(px),y=Y(py+r.h),w=r.w*10,h=r.h*10;
  svg+=box(x,y,w,h,color,'fill-opacity="'+(on?0.67:0.19)+'" stroke="'+(bad.has(j)?red:e?.i===j?gold:color)+'" stroke-width="'+(bad.has(j)||e?.i===j?3:1.4)+'" data-drag="'+j+'"');
  svg+=text(x+w/2,y+h/2,r.id,on?'#102336':'white',16);
 }
 for(const {i,j,fail} of added){
  const a=rs[i],b=rs[j];
  svg+=line(X(a.x+a.w/2),Y(a.y+a.h/2),X(b.x+b.w/2),Y(b.y+b.h/2),fail?red:mint,2,'pointer-events="none" stroke-dasharray="4 3"');
 }
 const y=Y(e?.y||0);
 svg+=line(36,y,810,y,gold,3,'pointer-events="none" data-motion="sweep"')+text(415,398,'Y = '+(e?.y||0)+'   ·   M1 + M2',gold,14);
 const failed=added.filter(p=>p.fail);
 const now=e?id(e.i)+(e.enter?T(' 进入',' enters'):T(' 离开',' leaves')):T('扫描准备','Ready');
 const count=(n,word)=>n+' '+word+(n===1?'':'s');
 let sentence=T('先按图层分组。暴力检查需要比较一百四十八对。扫描线只比较纵向有共同区间的同层图形。',
  'Group shapes by layer. Checking every pair takes '+total+' comparisons. The sweep only compares shapes on the same layer that overlap vertically.');
 if(e?.enter){
  sentence=T(id(e.i)+' 进入第 '+rs[e.i].layer+' 层的活动集合。新增 '+added.length+' 次比较，发现 '+failed.length+' 对违规。',
   id(e.i)+' enters the active set on metal '+rs[e.i].layer+'. This step adds '+count(added.length,'comparison')+' and finds '+count(failed.length,'violation')+'.');
 }else if(e){
  const tie=frames[n+1]?.e?.y===e.y&&frames[n+1].e.enter;
  sentence=id(e.i)+T(' 到达顶边，移出集合。',' leaves the active set at its top edge. ')+
   (tie?T('同一高度先移出再加入，排除仅在端点接触的图形。','At the same height, remove before inserting. This excludes shapes whose vertical intervals only meet at an endpoint.'):
    T('这一事件不需要新的间距比较。','No new gap checks are needed.'));
 }
 if(n===frames.length-1)sentence=T('扫描结束。实际比较 '+f.count+' 对，比逐对枚举少算 '+(total-f.count)+' 对，发现 '+hits.length+' 对间距违规。',
  'Sweep complete. We checked '+f.count+' of '+total+' pairs, skipped '+count(total-f.count,'comparison')+' and found '+count(hits.length,'spacing violation')+'.');
 const show=p=>id(p.i)+'–'+id(p.j)+' = '+p.g+(p.fail?' ✗':' ✓');
 const presets=[['sparse',T('分散','Sparse')],['dense',T('密集','Dense')]];
 const layoutSelect='<label>'+T('分布','Layout')+'<select name="preset">'+presets.map(([v,label])=>'<option value="'+v+'"'+(s.preset===v?' selected':'')+'>'+label+'</option>').join('')+'</select></label>';
 return {svg,phase:n+' / '+(frames.length-1)+'　'+now,formula:'Y = '+(e?.y||0)+'   ·   g ≥ '+s.gap,sentence,
 params:layoutSelect+select(T('最小间距','Min gap'),'gap',range(1,5),s.gap),
 stats:[[T('暴力枚举','All pairs'),total],[T('已比较 / 最终','Checked / final'),f.count+' / '+end.count],[T('最终少算','Skipped at end'),total-end.count],[T('已发现违规','Violations so far'),hits.length]],
 detail:T('当前活动集合','Active sets'),work:active.map((a,i)=>'<p><strong>M'+(i+1)+'</strong>　'+(a.map(id).join(' ')||'∅')+'</p>').join('')+
 '<p>'+T('本步新增 '+added.length+' 对',count(added.length,'new pair')+' this step')+'</p>'+(added.length?added.map(show).join('　'):T('无需比较','No comparisons needed'))+
 '<p>'+T('最近违规','Recent violations')+'</p><strong>'+(hits.slice(-4).map(show).join('　')||T('暂无','None yet'))+'</strong>'};
}
