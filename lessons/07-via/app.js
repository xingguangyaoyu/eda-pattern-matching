const $=id=>document.getElementById(id),video=$('video'),{duration,cues}=DATA
let zh=location.search.includes('zh')||(!location.search.includes('en')&&localStorage.getItem('via-lang')==='zh'),L=(a,b)=>zh?b:a
const set=(id,a,b)=>$(id).textContent=L(a,b),clock=s=>[Math.floor(s/60),Math.floor(s%60)].map(x=>String(x).padStart(2,'0')).join(':'),btn=(s,act,cl='')=>'<button class="'+cl+'" onclick="'+act+'">'+s+'</button>'
const pages=[['home','Overview','概览'],['film','Lesson','课程'],['lab','Via Lab','过孔实验'],['python','Python','编程'],['quiz','Quiz','测验'],['resources','Resources','资料']]
let route='home',hand=false,prev=-1
function view(){
 let k=location.hash.slice(1)||new URLSearchParams(location.search).get('view')||'';route=pages.some(p=>p[0]===k)?k:'home'
 pages.forEach(([id])=>$(id).hidden=id!==route)
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+route))
 if(route!=='film')video.pause()
 if(route==='home')progress()
 if(route==='lab')draw()
 if(route==='python')pyUI()
 if(route==='quiz')quizUI()
 scrollTo(0,0)
}
const words=(id,pair)=>$(id).textContent=pair[+zh], tr=p=>p[+zh]
let chapter,played=Number(localStorage.getItem('via-time'))||0
function progress(){$('progress').textContent=clock(played)+' / '+clock(duration)}
function language(){
 document.documentElement.lang=zh?'zh-CN':'en'
 $('nav').innerHTML=pages.map(([k,a,b])=>'<a href="#'+k+'">'+L(a,b)+'</a>').join('')
 set('lang','中文','English');set('kicker','PATTERN MATCHING   /   LAB 07','版图模式匹配   /   实验 07')
 $('title').innerHTML=L('Multi-layer<br><em>Via Enclosure</em>','多层过孔<br><em>包围检查</em>')
 set('summary','One via needs metal on both sides. Separate the layers, measure four margins and repair a missing enclosure.','一个过孔，上下两层金属。分离图层，测量四侧余量，亲手修复包围不足。')
 set('watch','▶   Watch lesson','▶   观看课程');set('explore','Open Via Lab   ↗','进入过孔实验   ↗')
 if(!$('rotate').textContent)$('rotate').textContent='↘  2D'
 set('path','Follow the via','跟随过孔探索');set('credits','Sources & downloads ↗','资料与来源 ↗')
 $('lessons').innerHTML=[[0,'01','Explore the stack','拆解金属堆叠','Why crossing tracks need a via.','两条走线为什么需要过孔？'],[16,'02','Find the marker','定位违规','Test V against each metal layer.','分别检查 V 与两层金属。'],[27,'03','Repair the layout','修复版图','Move C, then tighten the rule.','先移动 C，再提高余量门槛。']].map(([i,n,a,b,d,f],j)=>'<button class="lesson" onclick="playAt('+start(i)+')"><small>'+n+' &nbsp; / &nbsp; '+clock(start(i))+' &nbsp; ▶</small><h3>'+L(a,b)+'</h3><p>'+L(d,f)+'</p></button>').join('')
 set('transfer','Try this layout ↗','试试当前布局 ↗');set('bridge','Replay repair','回看修复');set('noteslabel','Key ideas','概念理解');set('getnotes','Course library ↗','课件与资料 ↗')
 chapter=[[0,'Why vias?','为什么需要过孔'],[4,'Alignment','对准偏差'],[9,'Original layout','原始版图'],[13,'Expand V','扩展 V'],[16,'Check M1','检查 M1'],[22,'Check M2','检查 M2'],[27,'Slide C','移动 C'],[34,'Raise the limit','提高门槛'],[39,'Resize C','改变 C 尺寸'],[41,'Code and practice','编程与练习']].map(([i,a,b])=>[start(i),L(a,b)])
 $('chapters').innerHTML=chapter.map(([v,n])=>btn('<span class="mono">'+clock(v)+'</span>'+n,'playAt('+v+')')).join('')
 $('notes').innerHTML=[
 ['Enclosure','包围量','Metal extends beyond the via to allow for small alignment errors. The example requires at least one grid unit on each side.','金属向过孔四周延伸，为微小对准偏差留出余量。示例要求四侧各至少 1 个网格单位。'],
 ['Four margins','四侧余量','For V inside A, subtract matching edge coordinates. Left, right, bottom and top are 3, 3, 1 and 1. The smallest value meets the limit.','V 在 A 内。对应边坐标相减，左、右、下、上余量分别为 3、3、1、1，最小值达到门槛。'],
 ['One rectangle per test','每次检查只需一个合格矩形','Expand V by the layer limit. At least one metal rectangle must contain this whole region. Partial matches cannot be combined in this model.','按该层门槛向四周扩展 V。至少一个金属矩形要独自覆盖整个区域。此模型不合并多个矩形。'],
 ['Counting markers','标记计数','Check every via against each layer independently. Record one marker per failed via and layer, even if several edges fail.','每个过孔都独立检查两层金属。一个过孔在一层失败只记一个标记，即使多侧违规。'],
 ['Move or resize?','移动还是扩展？','A 2 × 2 via with margin 2 needs a 6 × 6 region. Moving a four-row metal rectangle cannot make it tall enough.','2 × 2 过孔若要求余量为 2，就需要 6 × 6 的区域。只有 4 行高的矩形，仅靠平移无法满足要求。'],
 ['Scope','适用范围','This exercise checks rectangular enclosure only. It does not certify electrical connectivity, spacing, net identity or process compliance.','仅检查矩形包围关系。结果不能用于判断电气连通性、间距、网络归属或整套工艺规则是否合格。']
 ].map(([a,b,d,f])=>'<article><h3>'+L(a,b)+'</h3><p>'+L(d,f)+'</p></article>').join('')
 prev=-1;sync();labWords();practiceWords();files();view()
}
function start(i){return i?+(cues[i].t-.1).toFixed(3):0}
function sync(){
 let t=video.currentTime,n=chapter.findLastIndex(a=>t>=a[0])
 if(n!==prev){prev=n;$('where').textContent='LAB 07   /   '+chapter[n][1];set('filmtitle','Multi-layer via enclosure','多层过孔包围检查');document.querySelectorAll('#chapters button').forEach((b,i)=>b.classList.toggle('sel',i===n))}
 $('stamp').textContent=clock(t)+' / '+clock(duration)
 if(!video.paused){played=Math.max(played,t);localStorage.setItem('via-time',played)}
}
function playAt(s){location.hash='film';video.currentTime=s;video.play().catch(()=>{});sync()}
$('watch').onclick=()=>playAt(0);$('bridge').onclick=()=>playAt(start(27));video.ontimeupdate=sync
$('speed').onchange=()=>video.playbackRate=Number($('speed').value);$('lang').onclick=()=>{zh=!zh;localStorage.setItem('via-lang',zh?'zh':'en');language()}
function files(){
 $('files').innerHTML='<small>LAB 07</small><h2>'+L('Course library','学习资料')+'</h2><div class="cols">'+[
 [L('New lesson','新版教学'),['lesson.mp4','Film · MP4','教学视频 · MP4'],['via.srt','Bilingual captions','双语字幕'],['transcript.md','Bilingual transcript','双语逐字稿']],
 [L('Source materials','原始资料'),['slides.pptx','Original slides · PPTX','原版课件 · PPTX'],['slides.pdf','Original slides · PDF','原版课件 · PDF'],['tiny_patterns.json','Reference geometry · JSON','参考几何 · JSON'],['practice.py','Python exercises','Python 练习文件']]
 ].map(([h,...arr])=>'<article><h3>'+h+'</h3>'+arr.map(([u,a,b])=>'<a download href="'+u+'">↓ '+L(a,b)+'</a>').join('')+'</article>').join('')+'</div><article><h3>'+L('Attribution','来源与授权')+'</h3><p>'+L('Adapted from ','改编自 ')+'<a href="https://yongfu-li.github.io/eda-learning/courses/learn_pattern_matching/labs/multi-layer-via/index.html">Multi-layer via enclosure</a> · <a href="https://github.com/SJTU-YONGFU-RESEARCH-GRP/eda-learning/tree/main/courses/learn_pattern_matching">learn_pattern_matching contributors</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. '+L('New film, translation, lab and practice tasks. Slides and example data are unchanged.','新版视频、中文翻译、实验与练习为重新制作。原版课件和示例数据保持不变。')+' <a href="skulpt-license.txt">Skulpt license</a></p></article>'
}
const seed=()=>[['A','M1',2,2,10,6],['B','M1',11,2,15,5],['D','M1',18,2,19,8],['C','M2',4,8,14,12],['V','VIA',5,3,7,5]]
const ink={M1:'#64e6ff',VIA:'#ffc267',M2:'#bd9cff'}
let rows=seed(),limits=[1,1],pick=3,active=4,focus=1,visible=[true,true,true,true],goal=0,seq=1,undo=[],held=null
const state=()=>JSON.stringify([rows,limits,pick,active,focus,visible,goal,seq])
function save(){undo.push(state());if(undo.length>100)undo.shift()}
function liveGrid(){return {M1:rows.filter(a=>a[1]==='M1').map(a=>a.slice(2)),M2:rows.filter(a=>a[1]==='M2').map(a=>a.slice(2)),VIA:rows.filter(a=>a[1]==='VIA').map(a=>a.slice(2)),limits}}
function audit(data=rows,rules=limits){
 let pairs=[]
 data.forEach(([name,k,x,y,X,Y],index)=>{
 if(k!=='VIA')return
 for(let i of [0,1]){
 let layer='M'+(1+i),limit=rules[i]
 let options=data.filter(a=>a[1]===layer).map(([id,k,a,b,A,B])=>{
 let m=[x-a,A-X,y-b,B-Y],min=Math.min(...m);return {id,m,min,pass:min>=limit}})
 options.sort((a,b)=>b.min-a.min)
 pairs.push({index,name,i,layer,limit,options,pass:options.some(a=>a.pass)})}})
 return {pairs,count:pairs.filter(r=>!r.pass).length,ok:[0,1].map(i=>pairs.every(r=>r.i!==i||r.pass))}
}
function preset(n){
 save();rows=seed();limits=[1,1];pick=3;active=4;focus=1;goal=n;visible=[true,true,true,true];seq=1
 if(n===1)rows[3]=['C','M2',4,4,14,8]
 if(n===2)rows[3]=['C','M2',4,3,14,7]
 if(n>=3)rows[3]=['C','M2',4,2,14,6]
 if(n===4||n===5)limits[1]=2
 if(n===5)rows[3]=['C','M2',3,1,14,7]
 if(n===6){rows.push(['V2','VIA',11,3,13,5]);pick=active=5;focus=0}
 draw()
}
function select(i){pick=i;if(rows[i][1]==='VIA')active=i;else focus=+(rows[i][1]==='M2');draw()}
function add(k){save();let id;do{id=(k==='VIA'?'V':'R')+(++seq)}while(rows.some(r=>r[0]===id))
 let [,_,x,y,X,Y]=rows[active],a=limits[+(k==='M2')]
 rows.push(k==='VIA'?[id,k,12,3,14,5]:[id,k,Math.max(0,x-a),Math.max(0,y-a),Math.min(24,X+a),Math.min(16,Y+a)])
 visible[['M1','VIA','M2'].indexOf(k)]=true;select(rows.length-1)}
function removePicked(){if(pick<5)return;save();rows.splice(pick,1);pick=3;active=4;draw()}
function moveTo(i,x,y){let o=rows[i],w=o[4]-o[2],h=o[5]-o[3];x=Math.min(24-w,Math.max(0,Math.round(x)));y=Math.min(16-h,Math.max(0,Math.round(y)));o.splice(2,4,x,y,x+w,y+h)}
function modify(i,v){save();let o=rows[pick];v=Math.round(+v)||0
 if(i<2)moveTo(pick,i?o[2]:v,i?v:o[3])
 else if(i<4)o[i+2]=o[i]+Math.min((i===2?24:16)-o[i],Math.max(1,v))
 else{focus=i-4;limits[focus]=Math.max(0,Math.min(4,v))}
 draw()}
function labWords(){
 set('labtop','07    /    EXPERIMENT','07    /    互动实验');set('labtitle','Via Lab','过孔实验');set('reset','Reset','重置');set('undo','Undo','撤销');set('resume','▶ Resume','▶ 返回视频');set('drag','Drag any shape. Visibility affects the view only. Dashed gold shows the required region for the selected check.','拖动任意图形。隐藏图层仅改变视图。金色虚线是当前检查所需的包围区域。');set('angleLabel','Tilt','倾角');set('liftLabel','Separation','层距');set('yawLabel','Orbit','旋转')
 $('presets').innerHTML=[L('Original','原始布局'),L('Partial','部分重叠'),L('Zero margin','余量为零'),L('Repaired','已修复'),L('Strict M2','严格 M2'),L('Resized','扩展后'),L('Two vias','双过孔')].map((s,i)=>btn(s,'preset('+i+')')).join('')
}
$('undo').onclick=()=>{if(undo.length){[rows,limits,pick,active,focus,visible,goal,seq]=JSON.parse(undo.pop());draw()}}
$('reset').onclick=()=>{preset(0);$('angle').value=0;$('yaw').value=-24;$('lift').value=58;draw()}
$('resume').onclick=()=>playAt(video.currentTime)
$('transfer').onclick=()=>{
 video.pause();hand=true;let j=cues.findLastIndex(q=>q.t<=video.currentTime+.08)
 preset(j<0?0:j<8?3:j<27?0:j<29?1:j<31?2:j<34?3:j<39?4:5)
 if(j<22){pick=j<16?4:0;focus=0}
 if(j>=44)pick=4
 $('angle').value=j<9||j===16||j===22||j>=41?53:0
 location.hash='lab'
}
function draw(){
 let {pairs,count,ok}=audit(),r=pairs.find(v=>v.index===active&&v.i===focus),o=rows[pick]
 $('undo').disabled=!undo.length;$('resume').hidden=!hand
 document.querySelectorAll('#presets button').forEach((b,i)=>b.classList.toggle('sel',goal===i))
 $('layers').innerHTML=['M1','VIA','M2',L('Outline','虚线框')].map((s,i)=>btn((visible[i]?'✓ ':'')+s,'visible['+i+']=!visible['+i+'];draw()',visible[i]?'sel':'')).join('')+btn(+$('angle').value?L('Top view','俯视'):L('Explode','分层'),'toggleView()','accent')
 $('edit').innerHTML='<small>'+L('OBJECT','对象')+'</small><select aria-label="Object" onchange="select(+this.value)">'+rows.map(([id,k],i)=>'<option value="'+i+'" '+(i===pick?'selected':'')+'>'+id+'  ·  '+k+'</option>').join('')+'</select><div class="field">'+['X','Y',L('Width','宽'),L('Height','高'),L('M1 limit','M1 门槛'),L('M2 limit','M2 门槛')].map((s,i)=>'<label>'+s+'<input type="number" id="f'+i+'" step="1" value="'+[o[2],o[3],o[4]-o[2],o[5]-o[3],...limits][i]+'" onchange="modify('+i+',this.value)"></label>').join('')+'</div><div class="actions">'+['M1','VIA','M2'].map(k=>btn('+ '+k,"add('"+k+"')")).join('')+(pick>=5?btn(L('Delete','删除'),'removePicked()'):'')+'</div><p>'+L('Select a via, then add metal to fit its required region.','选中过孔，再添加金属，即可按该层门槛生成包围矩形。')+'</p>'
 $('metrics').innerHTML=['M1','M2',L('Vias','过孔'),L('Markers','标记')].map((s,i)=>'<div>'+s+'<b class="'+(i<2?ok[i]?'good':'bad':i===3&&count?'bad':'')+'">'+(i<2?ok[i]?L('PASS','通过'):L('FAIL','违规'):i===2?pairs.length/2:count)+'</b></div>').join('')
 $('checks').innerHTML=pairs.map(v=>btn(v.name+' / '+v.layer+(v.pass?' ✓':' ×'),'active='+v.index+';focus='+v.i+';draw()', (v===r?'sel ':'')+(v.pass?'good':'bad'))).join('')
 $('pairs').innerHTML='<h3>'+r.name+' → '+r.layer+' &nbsp; ≥ '+r.limit+'</h3><table><tr>'+[L('Metal','金属'),L('Left','左'),L('Right','右'),L('Bottom','下'),L('Top','上')].map(s=>'<th>'+s+'</th>').join('')+'</tr>'+r.options.map(a=>'<tr><td>'+a.id+(a.pass?' ✓':' ×')+'</td>'+a.m.map(v=>'<td class="'+(v<r.limit?'bad':'good')+'">'+v+'</td>').join('')+'</tr>').join('')+'</table><p>'+L('Signed edge differences. Negative values mean the via extends beyond that edge. One entire row must pass.','表格显示有符号边距，负数表示过孔超出对应边。至少一整行需通过。')+'</p>'
 let target=[[L('Repair C','修复 C'),L('Slide only C to y = 2. Keep its size and both rules.','只移动 C，使其底边到达 y = 2，保持尺寸和规则不变。')],[L('Stricter M2','加严 M2'),L('Keep M2 at 2. Change C to (3, 1) – (14, 7).','M2 门槛保持 2，把 C 改成 (3, 1) – (14, 7)。')],[L('Find the second via','修复第二个过孔'),L('Keep both vias fixed. Add an M1 rectangle to enclose V2.','两个过孔保持原位，新增 M1 金属矩形包围 V2。')]]
 let task=goal===6?2:goal>=4?1:0
 let fixed=seed().every((v,i)=>i===3||v.join()===rows[i].join()),solved=!count&&fixed&&limits[0]===1&&limits[1]===(task===1?2:1)&&rows[3].slice(2).join()===(task===1?'3,1,14,7':'4,2,14,6')&&(task===2?rows.some(v=>v.join()==='V2,VIA,11,3,13,5')&&rows.some((v,i)=>i>5&&v[1]==='M1'):rows.length===5)
 $('task').innerHTML='<small>'+L('CHALLENGE','挑战')+' 0'+(task+1)+'</small><h3>'+target[task][0]+'</h3><p>'+target[task][1]+'</p>'+(solved?'<p class="good">✓ '+L('Solved','已完成')+'</p>':'')+btn(L('Next challenge','下一挑战'),'preset('+[4,6,0][task]+')')
 paint()
}
let project,polys=[],transition=0
function toggleView(){
 let from=+$('angle').value,to=from?0:56,t=performance.now(),n=++transition
 function step(now){if(n!==transition)return;let k=Math.min(1,(now-t)/750);$('angle').value=from+(to-from)*(.5-.5*Math.cos(k*Math.PI));paint();if(k<1)requestAnimationFrame(step);else draw()}
 requestAnimationFrame(step)
}
for(let id of ['angle','lift','yaw'])$(id).oninput=()=>{transition++;draw()}
function paint(){
 let c=$('grid').getContext('2d'),tilt=+$('angle').value*Math.PI/180,s=Math.sin(tilt),y=+$('yaw').value*Math.PI/180*Math.min(1,tilt*2),a=Math.cos(y),b=Math.sin(y),h=s*+$('lift').value*1.46,v=Math.cos(tilt),scale=Math.min(36,863/(24*Math.abs(a)+16*Math.abs(b)),(542-2*h)/((16*Math.abs(a)+24*Math.abs(b))*v))
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,960,625);c.lineJoin='round'
 project=(x,y,z=0)=>[481+scale*((x-12)*a-(y-8)*b),307-v*scale*((x-12)*b+(y-8)*a)-z*h]
 const shape=([x,y,X,Y],z)=>[[x,y],[X,y],[X,Y],[x,Y]].map(q=>project(...q,z)),path=(pts,col,fill,w=1)=>{c.beginPath();pts.forEach(p=>c.lineTo(...p));if(fill){c.closePath();c.fillStyle=fill;c.fill()}c.strokeStyle=col;c.lineWidth=w;c.stroke()},label=(str,m,k,z=19)=>{c.fillStyle=k;c.font='bold '+z+'px Consolas';c.textAlign='center';c.textBaseline='middle';c.fillText(str,...m)}
 let edge=h>6?-1:0
 for(let i=0;i<=24;i++){path([project(i,0,edge),project(i,16,edge)],'#2a485d');if(!(i%2))label(i,project(i,-.73,edge),'#95acbb',16)}
 for(let j=0;j<=16;j++){path([project(0,j,edge),project(24,j,edge)],'#2a485d');if(!(j%2))label(j,project(-.73,j,edge),'#95acbb',16)}
 polys=[]
 let via=rows[active].slice(2),l=limits[focus],ring=via.map((x,i)=>x+(i<2?-1:1)*l),depth={M1:-1,M2:1,VIA:0}
 if(h>10&&visible[3])for(let i of [0,1,2,3]){c.setLineDash([6,5]);path([shape(via,-1)[i],shape(via,1)[i]],'#e6bc70');c.setLineDash([])}
 for(let k of (h>8?['M1','VIA','M2']:['M1','M2','VIA'])){
 let z=depth[k],col=ink[k];if(!visible[z+1])continue
 if(h>6){path(shape([0,0,24,16],z),col+'70',col+'08',1.3);label(k,project(22,14,z),col)}
 for(let [i,r] of rows.entries()){
 if(r[1]!==k)continue
 let [id,_,x,y,X,Y]=r,points=shape(r.slice(2),z),via=k==='VIA'
 if(h>5)for(let j of [b>0?3:1,0]){let q=points[j],p=points[(j+1)%4];path([q,p,[p[0],p[1]+8],[q[0],q[1]+8]],col+'a8','#143346')}
 path(points,pick===i?'#ffffff':col,via?'#f7bc60ed':col+(h>5?'55':'48'),pick===i?3:2)
 polys.push({points,i})
 let m=project((x+X)/2,(y+Y)/2,z);if(!via&&X-x>2)m=project(x+.6,Y-.55,z)
 c.fillStyle=via?'#472a0f':'#071422';c.beginPath();c.arc(...m,14,0,7);c.fill();label(id,m,via?'#ffe39e':col,16)
 }
 }
 if(visible[3]){c.setLineDash([8,5]);path(shape(ring,focus?1:-1),'#ffcf74','#ffb02d09',2.6);c.setLineDash([])}
 for(let p of audit().pairs.filter(p=>!p.pass&&visible[1]&&visible[p.i?2:0])){
 let r=rows[p.index],m=project(p.i?r[4]:r[2],r[5],0);c.fillStyle='#ff8276';c.beginPath();c.arc(...m,11,0,7);c.fill();label('!',m,'#351b20',17)}
}
function pt(e){let r=$('grid').getBoundingClientRect();return [(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*625/r.height]}
$('grid').onpointerdown=e=>{
 let [x,y]=pt(e),hits=polys.filter(({points})=>points.every(([X,Y],i)=>{let [u,v]=points[(i+1)%4];return (u-X)*(y-Y)-(v-Y)*(x-X)<=.001}))
 if(!hits.length)return;let hit=hits.find(o=>o.i===pick)||hits.at(-1);save();held=[x,y,...rows[hit.i].slice(2,4)];$('grid').setPointerCapture(e.pointerId);select(hit.i)}
$('grid').onpointermove=e=>{
 if(!held)return;let [X,Y,x,y]=held,[u,v]=pt(e),[a,b]=project(0,0),[c,d]=project(1,0),[f,g]=project(0,1);u-=X;v-=Y;c-=a;d-=b;f-=a;g-=b;let det=c*g-d*f
 moveTo(pick,x+(u*g-v*f)/det,y+(v*c-u*d)/det);draw()}
$('grid').onpointerup=$('grid').onlostpointercapture=$('grid').onpointercancel=()=>held=null
