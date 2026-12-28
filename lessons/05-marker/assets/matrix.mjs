const key=(i,j)=>Math.min(i,j)+','+Math.max(i,j);
export function matrixView($,T){
 const cells=new Map(),grid=$('matrix');
 let selected='0,1',notes=new Map();
 function select(k){
  cells.get(selected)?.classList.remove('chosen');
  selected=k;cells.get(k).classList.add('chosen');
  $('pairNote').textContent=notes.get(k);
 }
 function build(rs){
  const label=(v,x,y)=>{
   const el=document.createElement('b');el.textContent=v;
   el.style.gridArea=y+' / '+x;grid.append(el);
  };
  rs.forEach((a,i)=>{
   label(a.id,i+2,1);label(a.id,1,i+2);
   for(let j=i+1;j<rs.length;j++){
    const el=document.createElement('button'),k=key(i,j);
    el.style.gridArea=(i+2)+' / '+(j+2);el.dataset.pair=k;
    el.onclick=()=>select(k);grid.append(el);cells.set(k,el);
   }
  });
 }
 return (s,frames,n)=>{
  const f=frames[n],rs=s.rects,e=f.e,last=n===frames.length-1;
  if(!cells.size)build(rs);
  const visited=new Map(f.pairs.map(p=>[key(p.i,p.j),p]));
  const fresh=new Set(f.added.map(p=>key(p.i,p.j)));
  const ended=new Set(frames.slice(1,n+1).filter(x=>!x.e.enter).map(x=>x.e.i));
  for(const [k,el] of cells){
   const [a,b]=k.split(',').map(Number),r=rs[a],t=rs[b],p=visited.get(k);
   const skip=ended.has(a)||ended.has(b);
   const kind=r.layer!==t.layer?'cross':p?p.fail?'fail':'pass':skip?'skip':'wait';
   const dy=Math.min(r.y+r.h,t.y+t.h)-Math.max(r.y,t.y);
   const note=r.id+'–'+t.id+'　'+(kind==='cross'?T('不同图层，排除。','Different layers. Excluded.'):
    kind==='wait'?T('同层组合，尚未处理。','Same layer. Waiting for the sweep.'):
    kind==='skip'?T('纵向交集长度为零，跳过间距检查。','No positive vertical overlap. Gap check skipped.'):
    T('纵向重叠 '+dy+'，水平间距 ','Vertical overlap is '+dy+'. Horizontal gap is ')+p.g+
    (p.fail?' < '+s.gap+T('，违规。','. Violation.'):' ≥ '+s.gap+T('，通过。','. Pass.')));
   if(notes.get(k)!==note){notes.set(k,note);el.title=note;el.setAttribute('aria-label',note)}
   const cls=kind+(fresh.has(k)?' fresh':'')+(selected===k?' chosen':'');
   if(el.className!==cls)el.className=cls;
  }
  $('pairNote').textContent=notes.get(selected);
  $('stepName').textContent=T('事件 ','Event ')+n+' / '+(frames.length-1)+(e?'　Y = '+e.y+'　'+rs[e.i].id+(e.enter?T(' 进入',' enters'):T(' 离开',' leaves')):T('　准备','　Ready'));
  $('minus').disabled=!n;$('plus').disabled=$('finish').disabled=last;
  $('compare').textContent=s.preset==='dense'?T('回到分散示例，比较结果','Compare with the sparse layout'):T('切到密集示例，查看最坏情况','See the worst case in the dense layout');
  $('sets').innerHTML=f.active.map((a,i)=>'<div>M'+(i+1)+'　'+(a.map(j=>'<span'+(j===e?.i?' class="enter"':'')+'>'+rs[j].id+'</span>').join('')||'∅')+
    (e&&!e.enter&&rs[e.i].layer===i+1?'<del>'+rs[e.i].id+'</del>':'')+'</div>').join('');
  const rows=!e?[0]:e.enter?[2,...(f.added.some(p=>p.fail)?[3]:[]),4]:last?[1,5]:[1];
  [...$('code').children].forEach((el,i)=>el.classList.toggle('current',rows.includes(i)));
 };
}
