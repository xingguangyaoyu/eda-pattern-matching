import {language,rememberLanguage} from './language.mjs';
import {presets,calculate,pose,titles,timeline,branch,inspect,labelOf,identity,diff} from './short-model.mjs';
import {background,scene,facts,changes,dx,dy} from './short-scene.mjs';
import {ids,initial} from './engine.mjs';
import {clock} from './playback.mjs?v=7';
import {phrases} from './short-lines.mjs';
import {board} from './board.mjs';
const $=id=>document.getElementById(id),canvas=$('canvas'),url=new URL(location.href);
let lang=language();
const T=(a,b)=>lang==='zh'?a:b,fmt=t=>Math.floor((t+.001)/60)+':'+String(Math.floor((t+.001)%60)).padStart(2,'0');
const practice=url.searchParams.has('challenge');
let level=0;
const tasks=[['加宽过细的 D','Widen D'],['给 B 留出间距','Space B'],['同时解决两类违规','Repair both']];
function puzzle(i){
 const s=initial();s.edited=true;
 s.rects[1][0]=[12,11,13][i];s.rects[2][2]=i===1?3:1;
 return s;
}
const cases=presets(),history=[],meta={};
if(practice)cases[4]=puzzle(level);
await Promise.all(['zh','en'].map(async k=>meta[k]=await (await fetch('media/short.'+k+'.json?v=7')).json()));
let models=[],list=[],focus=practice?2:0,drag=null,visible=-1,displayed,dual=false,mute=false;
const player=clock(render,()=>{$('message').textContent=T('语音暂不可用','Audio unavailable')},'short');
function materials(){
 $('advanced').href='advanced.html?lang='+lang;
 document.documentElement.lang=lang;
 document.title=T('模式匹配 · 从矩形到违规标记','Pattern matching · From rectangles to markers');
 const names={lessonNav:T('基础主课','Core lesson'),labNav:T('规则实验','Lab'),quizNav:T('自测','Quiz'),readNav:T('讲义','Notes'),
  lang:T('English','中文'),baseMode:practice?T('修复挑战','Repair'):T('互动主课','Interactive lesson'),long:T('完整例题与规则推导 ↗','Worked example ↗'),
  advanced:T('进阶实验 · 24 个矩形 ↗','24-shape sweep ↗'),kicker:'PATTERN MATCHING   /   05',
  title:practice?T('你能清空违规列表吗？','Can you clear the markers?'):T('模式匹配，如何找出版图违规？','How do we find layout violations?'),
  tip:practice?T('左右拖动 B，或拖动 D 改变宽度。规则固定，所有标记消失即过关。','Slide B horizontally or drag D to resize it. Clear every marker under fixed rules.'):T('点播放，从一个矩形学到扫描线。直接拖动图形，拉白色手柄改尺寸，后续动画和语音会沿用你的版图。','Play the lesson, drag shapes or resize with the white handles. The sweep and narration adapt to your layout.'),
  outline:practice?T('三关挑战','Challenges'):T('主课目录','Chapters'),liveTitle:T('违规追踪','Live markers'),again:T('重播本节','Replay'),pickLabel:T('选中','Select'),widthLabel:T('M1 宽度下限','Min width'),
  gapLabel:T('最小间距','Min gap'),undo:T('撤销','Undo'),reset:T('重置','Reset'),jump:practice?T('下一关','Next task'):T('看结果','Result'),
  hint:T('看提示','Hint'),demo:T('示范一步','Show one step'),
  scriptTitle:T('逐句讲稿 · 点击定位','Transcript'),challenge:T('动手试两次','Try two changes'),back:T('回到演示 ↑','Back ↑')};
 for(const [k,v] of Object.entries(names))$(k).textContent=v;
 for(const [id,hash] of [['long',''],['labNav','#lab'],['quizNav','#quiz'],['readNav','#read']])$(id).href='detail.html?lang='+lang+hash;
 $('py').href='python/?lang='+lang;
 $('lessonNav').href='./?lang='+lang;
 for(const id of ['challengeLink','exerciseLink']){
  $(id).textContent=practice?T('← 返回主课','← Core lesson'):T('自主修复挑战 ↗','Repair challenge ↗');
  $(id).href='?lang='+lang+(practice?'':'&challenge=1');
 }
 $('filmFile').textContent=T('观看固定视频 · 06:00 ↗','Chinese video · 06:00 ↗');
 $('py').target='_blank';$('py').rel='noopener';
 $('download').textContent=T('下载 MP4','Download MP4');
 $('defaultRun').textContent=T('从头播放原例','Play original');
 $('extras').textContent=T('拓展练习','Further practice');
 $('guidance').textContent=practice?T('B 只能水平移动，D 只能加宽或缩窄。注意修好一侧时，另一侧是否又出现了红线。','B moves horizontally and D changes width. Check both sides after each edit.'):T('方向键移动，Shift + 方向键改尺寸。修改后会按新结果重新讲解，时长随之变化。','Use arrows to move and Shift + arrows to resize. Edits change the narration and runtime.');
 $('chapters').innerHTML=(practice?tasks:titles).map((p,i)=>'<button data-ch="'+i+'"><span>0'+(i+1)+'</span>'+T(...p)+'<small></small></button>').join('');
 $('theater').classList.toggle('practice',practice);
 $('practice').hidden=!practice;
 for(const id of ['defaultRun','filmFile','download','challenge','articles'])$(id).hidden=practice;
 $('width').disabled=$('gap').disabled=practice;
 $('articles').innerHTML=[[1,T('间距为零，还是跳过？','Zero gap or skipped?'),T('把 B 拖到 A 的右边缘，再把 B 的底边抬到 A 的顶边。比较两次的投影和标记。','Touch the right side of A, then raise B to the top of A. Compare the projections.')],
 [4,T('标记总数没变，修好了吗？','Same count, different errors?'),T('把 B 向右拖两格。看哪条记录消失，哪一条又出现。','Move B right by two and identify the old and new markers.')]].map(([i,h,p])=>'<article><h3>'+h+'</h3><p>'+p+'</p><button data-try="'+i+'">'+T('试一试 ↑','Try it ↑')+'</button></article>').join('');
 $('mute').textContent=mute?T('静音','Muted'):T('语音','Voice');
 $('full').hidden=!$('theater').requestFullscreen;
 for(const [id,title] of Object.entries({prev:T('上一句','Previous'),next:T('下一句','Next'),canvas:names.tip,seek:T('进度','Progress'),speed:T('速度','Speed'),full:T('全屏','Fullscreen'),cc:T('双语','Bilingual')}))$(id).setAttribute('aria-label',title);
}
function html(id,value){const el=$(id);if(el._html!==value){el.innerHTML=value;el._html=value}}
function paint(p,m,slot){
 if(focus>=p.n)focus=0;
 const {state:s,result:r}=p;
 const sample={rects:s.rects.slice(0,p.n),width:s.width,space:s.space};
 const py='python/?lang='+lang+'#case='+encodeURIComponent(JSON.stringify(sample));
 if($('py').getAttribute('href')!==py)$('py').setAttribute('href',py);
 $('art').innerHTML=scene(p,m,slot,focus,p.t,T);
 const {heading,eq,steps,at}=facts(m,slot,T,p);
 board(heading,eq,steps,at);
 const [x,y,w,h]=s.rects[focus];
 $('formula').textContent=ids[focus]+' ('+x+', '+y+')   '+w+' × '+h;
 const delta=drag?diff(drag.base.result,r):m.prefix&&p.n===m.s.feedback.visible?diff(m.s.feedback.previous,r):changes(p,m);
 const extra=new Set(delta.added.map(identity));
 html('numbers',[[T('宽度违规','Width'),r.w],[T('间距违规','Spacing'),r.p]].map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join(''));
 const row=(q,cls,prefix)=>'<div class="'+cls+'">'+prefix+' '+q.layer+' · '+labelOf(q)+' '+(q.type==='width'?T('宽度','width'):T('间距','gap'))+' '+q.value+' &lt; '+q.limit+'</div>';
 html('liveRows',delta.gone.map(q=>row(q,'gone',T('已消除','Cleared'))).join('')+r.markers.map(q=>extra.has(identity(q))?row(q,'new',T('新增','New')):row(q,'','')).join('')+(!r.markers.length?'<div class="ok">✓ '+(practice?T('本关通过','Solved'):T('当前无违规','No current markers'))+'</div>':''));
 html('pick',ids.slice(0,p.n).map((v,i)=>practice&&![1,2].includes(i)?'':'<option value="'+i+'">'+v+'</option>').join(''));
 $('pick').value=focus;$('width').value=s.width;$('gap').value=s.space;
 if(practice){
  $('demo').disabled=!r.markers.length;
  $('jump').disabled=!!r.markers.length;
  $('jump').textContent=level===2?T('返回主课','Finish'):T('下一关','Next task');
 }
}
function render({run,waiting,time,duration,index,q,t,ended}){
 if(drag)return;
 const {ch,slot}=q,m=models[ch];
 displayed=pose(m,slot,t);
 paint(displayed,m,slot);
 $('clock').textContent=fmt(time)+' / '+fmt(duration);
 $('seek').value=Math.round(time*1000/duration);
 $('play').textContent=waiting?T('载入中','Loading'):run?T('Ⅱ 暂停','Ⅱ Pause'):ended?T('↻ 重看','↻ Replay'):time?T('▶ 继续','▶ Resume'):T('▶ 开始讲解','▶ Play');
 $('baseMode').textContent=run?T('Ⅱ 暂停讲解','Ⅱ Pause'):time&&!ended?T('▶ 继续互动讲解','▶ Resume'):practice?T('▶ 讲解当前版图','▶ Explain layout'):T('▶ 播放互动主课','▶ Play interactive lesson');
 $('theater').classList.toggle('talk',run&&!waiting&&!mute);
 if(visible===index)return;
 visible=index;
 $('theater').dataset.cue=q.key;$('theater').dataset.phase=ch;
 $('stageTitle').textContent='0'+((practice?level:ch)+1)+' / '+T(...(practice?tasks[level]:titles[ch]))+(cases[ch].edited?T(' · 已调整',' · Edited'):'');
 $('count').textContent=practice?'0'+(level+1)+' / 03':'0'+(ch+1)+' / 05';
 $('caption').textContent=T(...phrases[q.key]);$('second').textContent=dual?phrases[q.key][T(1,0)]:'';
 for(const el of $('chapters').children)el.setAttribute('aria-current',+el.dataset.ch===(practice?level:ch));
 for(const el of $('lines').children)el.setAttribute('aria-current',+el.dataset.idx===index);
 $('prev').disabled=index===0;$('next').disabled=index===list.length-1;
 $('undo').disabled=!history.length;

}
function rebuild(chapter=0,go=false,t=0,slot=0){
 models=cases.map(calculate);
 if(practice)models[4].keys=models[4].keys.filter(key=>!['resize','scopeEnd','incremental','zeroAudit'].includes(key));
 list=timeline(models).filter(q=>!practice||q.ch===4);
 const index=startOf(chapter)+slot;
 $('lines').innerHTML=list.map(({key,ch},i)=>'<button data-idx="'+i+'">0'+(ch+1)+'　'+T(...phrases[key])+'</button>').join('');
 visible=-1;player.replace(list,lang,meta[lang],index,t);
 if(!practice)[...$('chapters').querySelectorAll('small')].forEach((el,i)=>el.textContent=fmt(player.shots.filter(q=>q.ch===i).reduce((a,q)=>a+q.seconds,0)));
 if(go)player.play(90);
}
const ch=()=>player.state().q.ch;
function seek(i,go=true){player.seek(player.shots[i].start,go)}
function startOf(i){return list.findIndex(q=>q.ch===i)}
function save(i){history.push({i,all:cases.slice(),slot:player.state().q.slot,t:player.state().t,focus});if(history.length>35)history.shift()}
function assign(i,s){cases.fill(s,i)}
function change(s){
 const prev=displayed.state,i=ch();
 if(JSON.stringify([prev.rects,prev.width,prev.space])===JSON.stringify([s.rects,s.width,s.space]))return false;
 save(i);assign(i,branch(i,displayed.n,prev,s));$('clue').textContent='';rebuild(i,true);return true;
}
const clamp=(v,max,min=0)=>Math.max(min,Math.min(v,max));
function edited(base,u,v,mode){
 const rects=base.state.rects.map(a=>a.slice()),r=rects[focus];
 if(practice)mode=focus===2?'width':'move';
 if(mode==='move'){
  r[0]=clamp(r[0]+u,24-r[2],practice?10:0);
  if(practice)r[0]=Math.min(r[0],14);
  else r[1]=clamp(r[1]+v,16-r[3]);
 }else{
  if(mode!=='height')r[2]=clamp(r[2]+u,24-r[0],1);
  if(mode!=='width')r[3]=clamp(r[3]+v,16-r[1],1);
 }
 return {moving:rects,state:{...base.state,rects:rects.map(a=>a.map(Math.round))}};
}
canvas.onpointerdown=e=>{
 const target=e.target.closest('[data-piece]');if(!target||drag||!e.isPrimary||e.button)return;
 const i=+target.dataset.piece;
 if(practice&&i!==1&&i!==2)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
 focus=i;
 const run=player.state().run;
 player.pause(false);player.warm();
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:displayed,scale:canvas.getScreenCTM().a,run,
  mode:e.target.hasAttribute('data-resize')?'width':e.target.hasAttribute('data-height')?'height':'move'};
};
function move(e){
 const d=drag;if(!d||d.id!==e.pointerId)return;
 const {moving,state}=edited(d.base,(e.clientX-d.x)/d.scale/dx,(d.y-e.clientY)/d.scale/dy,d.mode);
 d.next=state;
 const {ch,slot}=player.state().q,result=inspect(state,d.base.n);
 paint({...d.base,moving,state,result},models[ch],slot);
 const {gone,added}=diff(d.base.result,result);
 $('caption').textContent=ids[focus]+'　'+T('消除 ','Cleared ')+gone.length+T('　新增 ','　New ')+added.length+T('　当前违规 ','　Current ')+result.markers.length;
 $('second').textContent='';
}
canvas.onpointermove=move;
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const d=drag,commit=e.type==='pointerup'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>2;
 if(commit)move(e);drag=null;
 if(commit&&change(d.next))return;
 visible=-1;render(player.state());if(d.run)player.play();
};
canvas.onkeydown=e=>{
 const v={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!v||drag)return;
 e.preventDefault();change(edited(displayed,...v,e.shiftKey?'resize':'move').state);
};
$('pick').onchange=e=>{focus=+e.target.value;render(player.state());canvas.focus({preventScroll:true})};
$('width').onchange=e=>change({...displayed.state,width:+e.target.value});
$('gap').onchange=e=>change({...displayed.state,space:+e.target.value});
function task(i){
 level=i;history.length=0;focus=i===0?2:1;cases[4]=puzzle(i);$('clue').textContent='';rebuild(4);
}
$('hint').onclick=()=>$('clue').textContent=displayed.result.p?T('A 在 10 结束，D 从 18 开始。B 宽 4，左右各需留 2。','B needs two units on each side between 10 and 18.'):T('D 的高度是 6。比较它的横向尺寸和下限 3。','D is six high. Compare its width with three.');
$('demo').onclick=()=>{
 const rects=displayed.state.rects.map(a=>a.slice());
 if(displayed.result.p){focus=1;rects[1][0]=12}else{focus=2;rects[2][2]=3}
 change({...displayed.state,rects});
};
$('play').onclick=()=>player.state().run?player.pause():player.play();
$('prev').onclick=()=>seek(player.state().index-1);
$('next').onclick=()=>seek(player.state().index+1);
$('jump').onclick=()=>practice?(level===2?location.assign('./?lang='+lang):task(level+1)):seek(startOf(ch())+models[ch()].keys.length-1);
$('again').onclick=()=>seek(startOf(ch()));
$('reset').onclick=()=>{const i=ch();save(i);assign(i,practice?puzzle(level):presets()[i]);rebuild(i);$('clue').textContent=''};
$('undo').onclick=()=>{if(history.length){const h=history.pop();cases.splice(0,cases.length,...h.all);focus=h.focus;rebuild(h.i,false,h.t,h.slot)}};
$('speed').onchange=()=>player.configure(mute,+$('speed').value);
$('mute').onclick=()=>{mute=!mute;$('mute').textContent=mute?T('静音','Muted'):T('语音','Voice');player.configure(mute,+$('speed').value)};
$('cc').onclick=()=>{dual=!dual;$('cc').setAttribute('aria-pressed',dual);visible=-1;render(player.state())};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('theater').requestFullscreen();
let resume=false;
$('seek').oninput=e=>{resume||=player.state().run;player.seek(+e.target.value*player.state().duration/1000,false)};
$('seek').onchange=()=>{if(resume&&!player.state().ended)player.play();resume=false};
$('lang').onclick=()=>{
 const a=player.state();player.pause();lang=T('en','zh');rememberLanguage(lang);materials();rebuild(a.q.ch,a.run,a.t,a.q.slot);
};
$('chapters').onclick=e=>{const el=e.target.closest('button');if(el){if(practice)task(+el.dataset.ch);else seek(startOf(+el.dataset.ch));if(innerWidth<960)$('theater').scrollIntoView()}};
$('articles').onclick=e=>{if(e.target.dataset.try){const i=+e.target.dataset.try;save(ch());assign(i,presets()[i]);focus=1;rebuild(i);$('theater').scrollIntoView()}};
$('lines').onclick=e=>{if(e.target.dataset.idx){seek(+e.target.dataset.idx);$('theater').scrollIntoView()}};
$('defaultRun').onclick=()=>{
 save(ch());cases.splice(0,cases.length,...presets());focus=1;rebuild(0,true);
};
$('baseMode').onclick=()=>{$('play').click();$('theater').scrollIntoView({block:'start'})};
$('py').onclick=$('filmFile').onclick=()=>player.pause();
if(['#lab','#quiz','#read'].includes(location.hash))location.replace('detail.html'+location.search+location.hash);
$('base').innerHTML=background();materials();rebuild(practice?4:0);
