import {init,draw,solve,change,move,setup} from './experiment.mjs?v=8';
import {language,rememberLanguage} from './language.mjs';
import {matrixView} from './matrix.mjs?v=8';
const $=id=>document.getElementById(id),svg=$('diagram'),synth=window.speechSynthesis;
let state=init(),step=0,frames=solve(state),playing=false,spoken=!!synth,token=0,timer,drag;
let lang=language();
const T=(zh,en)=>lang==='en'?en:zh;
setup($,T,lang);
const refresh=matrixView($,T);
$('lang').onclick=()=>{
 const resume=playing;
 stop();
 lang=T('en','zh');
 rememberLanguage(lang);
 setup($,T,lang);
 playing=resume;render();
 if(resume)advance();
};
$('minus').onclick=()=>go(step-1);
$('plus').onclick=()=>go(step+1);
$('finish').onclick=()=>go(frames.length-1);
$('compare').onclick=()=>{
 change(state,'preset',state.preset==='dense'?'sparse':'dense',step);
 frames=solve(state);go(frames.length-1);
};
function render(){
 const view=draw(state,frames,step,T);
 refresh(state,frames,step);
 const before=new Map();
 const animate=!drag&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(animate)for(const el of svg.querySelectorAll('[data-motion]'))before.set(el.dataset.motion,el.getBBox());
 svg.innerHTML=view.svg;
 if(before.size)for(const el of svg.querySelectorAll('[data-motion]')){
  const a=before.get(el.dataset.motion),b=el.getBBox();
  if(!a||a.x===b.x&&a.y===b.y)continue;
  el.animate([{transform:'translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px)'},{transform:'translate(0,0)'}],{duration:420,easing:'ease-out'});
 }
 for(const id of ['phase','formula','sentence','detail'])$(id).textContent=view[id];
 $('working').innerHTML=view.work;
 $('stats').innerHTML=view.stats.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
 if(!drag)$('params').innerHTML=view.params;
 $('position').max=frames.length-1;$('position').value=step;
 $('run').textContent=playing?T('Ⅱ 暂停','Ⅱ Pause'):step===frames.length-1?T('↻ 重演','↻ Replay'):T('▶ 播放','▶ Play');
 $('back').disabled=step===0;$('forward').disabled=step===frames.length-1;
 $('speak').textContent=spoken?T('语音开','Voice on'):T('仅字幕','Captions only');
 $('speak').disabled=!synth;
}
function stop(){
 token++;clearTimeout(timer);playing=false;synth?.cancel();
}
function advance(){
 const id=++token,words=$('sentence').textContent;
 function end(){
  if(id!==token)return;
  clearTimeout(timer);
  if(step===frames.length-1){stop();render();return}
  step++;render();advance();
 }
 if(!spoken){timer=setTimeout(end,1550);return}
 const u=new SpeechSynthesisUtterance(words);
 u.lang=T('zh-CN','en-US');u.rate=1.08;
 const voices=synth.getVoices();
 const voice=voices.find(v=>v.lang===u.lang)||voices.find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===lang);
 if(voice)u.voice=voice;
 u.onend=end;
 u.onerror=()=>{if(id===token){spoken=false;render();clearTimeout(timer);timer=setTimeout(end,2100)}};
 timer=setTimeout(end,Math.max(8000,words.length*T(520,145)));
 synth.speak(u);
}
function go(n,autoplay=false){
 stop();step=Math.min(frames.length-1,Math.max(0,n));
 playing=autoplay;render();if(playing)advance();
}
$('run').onclick=()=>go(!playing&&step===frames.length-1?0:step,!playing);
$('back').onclick=()=>go(step-1);
$('forward').onclick=()=>go(step+1);
$('position').oninput=e=>go(+e.target.value);
$('restart').onclick=()=>go(0);
$('speak').onclick=()=>{spoken=!spoken;go(step,playing)};
$('restore').onclick=()=>{state=init();frames=solve(state);go(0)};
$('params').onchange=e=>{
 const n=change(state,e.target.name,e.target.value,step);
 frames=solve(state);go(n,playing);
};
svg.onpointerdown=e=>{
 const target=e.target.closest('[data-drag]');if(!target||drag||!e.isPrimary||e.button)return;
 e.preventDefault();svg.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,i:+target.dataset.drag,old:structuredClone(state),x:e.clientX,y:e.clientY,
  scale:svg.getScreenCTM().a,resume:playing,at:step};
 stop();update(e);
};
function update(e){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;
 step=move(state,d.old,d.i,(e.clientX-d.x)/d.scale,(e.clientY-d.y)/d.scale,d.at);
 frames=solve(state);render();
}
svg.onpointermove=update;
svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(e.type==='pointerup')update(e);
 else{state=drag.old;step=drag.at}
 const resume=drag.resume;drag=null;delete state.preview;
 frames=solve(state);go(step,resume);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)go(step)});
window.addEventListener('pagehide',stop);
render();
