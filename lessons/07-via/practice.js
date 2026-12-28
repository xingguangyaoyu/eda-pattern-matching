function sandbox(){
 self.onmessage=async({data:d})=>{
 let out='',values=[],err='';
 Sk.configure({output:s=>{if(out.length>12000)throw Error('Output limit exceeded');out+=s},__future__:Sk.python3,execLimit:2000,read:name=>{if(Sk.builtinFiles.files[name]!=null)return Sk.builtinFiles.files[name];throw Error('Only built-in functions are supported.')}});
 try{let pre=d.free?'grid = '+JSON.stringify(d.grid)+'\n':'';
 let body=pre+d.code+'\n\n'+d.calls.map((x,i)=>'lab_result_'+i+' = '+x).join('\n');
 let mod=await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<stdin>',false,body,true));
 for(let i=0;i<d.calls.length;i++){let val=mod.$d['lab_result_'+i];values.push(Sk.ffi.remapToJs(val))}
 }catch(e){err=String(e)}
 self.postMessage({out,values,err})
 }
}

let py=0,worker=null
const exercises=[
['Margins','四侧余量','Return [left, right, bottom, top] as signed differences.','返回有符号余量 [左, 右, 下, 上]。','margins(v, r)','    x,y,X,Y = v\n    a,b,A,B = r\n    return [x-a, A-X, y-b, B-Y]',[
['margins([5,3,7,5],[2,2,10,6])',[3,3,1,1]],['margins([5,3,7,5],[4,8,14,12])',[1,7,-5,7]],['margins([0,0,2,2],[0,0,2,2])',[0,0,0,0]],['margins([1,1,2,2],[0,0,3,3])',[1,1,1,1]],['margins([3,1,5,4],[2,0,4,7])',[1,-1,1,3]]]],
['One layer','单层检查','Does any one rectangle cover the expanded via?','是否存在一个矩形独立覆盖扩展后的过孔？','passes(v, metals, limit)','    x,y,X,Y = v\n    return any(min(x-a,A-X,y-b,B-Y) >= limit\n               for a,b,A,B in metals)',[
['passes([5,3,7,5],grid0,1)'.replace('grid0','[[2,2,10,6]]'),true],['passes([5,3,7,5],[[4,3,14,7]],1)',false],['passes([5,3,7,5],[],0)',false],['passes([5,3,7,5],[[4,2,6,6],[6,2,8,6]],1)',false],['passes([5,3,7,5],[[4,8,14,12],[3,1,14,7]],2)',true]]],
['Markers','标记计数','Count failed via-layer checks. Each row holds [M1 passed, M2 passed] for one via.','每行是一个过孔的 [M1 是否通过, M2 是否通过]。统计失败的检查次数。','markers(results)','    return sum(int(not a)+int(not b) for a,b in results)',[
['markers([[True,False]])',1],['markers([[False,False]])',2],['markers([[True,True]])',0],['markers([])',0],['markers([[False,False],[False,True]])',3]]],
['Playground','自由编程','Inspect the current Via Lab layout.','读取当前实验布局。','','print(grid)\nfor v in grid["VIA"]:\n    print(v, grid["limits"])',[]]]

function template(i,reveal){let p=exercises[i];return i===3?p[5]:'def '+p[4]+':\n'+(reveal?p[5]:'    # TODO\n    pass')}
function practiceWords(){set('pytitle','Python Lab','Python 实验');set('run','▶ Run','▶ 运行');set('starter','Reset code','重置代码');set('solution','Show solution','参考答案');set('outlabel','Console','运行结果');set('dataTitle','Live layout · grid','当前布局 · grid')}
function pyUI(){
 $('ptabs').innerHTML=exercises.map((q,i)=>btn(q[+zh],'py='+i+';pyUI()',py===i?'sel':'')).join('')
 $('prompt').textContent=exercises[py][2+Number(zh)]
 $('hint').textContent=L('Rectangles use [x0, y0, x1, y1]. Try print(grid) for live geometry.','矩形格式为 [x0, y0, x1, y1]。用 print(grid) 查看当前几何数据。')
 $('live').textContent=JSON.stringify(liveGrid());$('code').value=localStorage.getItem('via-code'+py)??template(py);$('solution').hidden=py===3
 $('output').textContent=py===3?'> print(grid)':exercises[py][6].map(([s,v])=>s+' → '+JSON.stringify(v)).join('\n\n')
}
$('code').oninput=()=>localStorage.setItem('via-code'+py,$('code').value)
$('starter').onclick=$('solution').onclick=e=>{$('code').value=template(py,e.target.id==='solution');$('code').oninput()}
$('run').onclick=()=>{
 if(worker)worker.terminate()
 let id=py,tests=exercises[id][6],url=URL.createObjectURL(new Blob([PY_ENGINE,'\n;('+sandbox.toString()+')();'],{type:'application/javascript'})),w=worker=new Worker(url);URL.revokeObjectURL(url)
 $('output').textContent='…'
 let timer=setTimeout(()=>done('Timeout'),5000)
 function done(s){clearTimeout(timer);w.terminate();if(worker===w){worker=null;if(id===py)$('output').textContent=s}}
 w.onerror=e=>done(e.message)
 w.onmessage=({data:d})=>{let score=0,r=tests.map(([input,v],i)=>{let ok=JSON.stringify(v)===JSON.stringify(d.values[i]);if(ok)score++;return (ok?'✓ ':'× ')+input+' → '+JSON.stringify(d.values[i])})
 done(d.out+(d.err||(!tests.length?'':score+' / '+r.length+'\n\n'+r.join('\n\n'))))}
 w.postMessage({free:true,grid:liveGrid(),code:$('code').value,calls:tests.map(t=>t[0])})
}

const questions=[
['What is the via used for?','过孔的作用是什么？',['Connect layers · 层间连接','Resize the chip · 改变芯片尺寸','Set the grid · 定义网格'],0,'A conducting link joins different metal layers.','导电结构连接不同金属层。'],
['What is the size of V?','V 的尺寸是多少？',['1 × 2','2 × 2','4 × 4'],1,'7 − 5 = 2 and 5 − 3 = 2.','两个方向的跨度都是 2。'],
['With limit 1, how large is the required region?','门槛为 1 时，所需区域有多大？',['2 × 2','3 × 3','4 × 4'],2,'Add one on both sides of each axis.','每个方向两边各加 1。'],
['Which rectangle passes for V on M1?','M1 哪个矩形满足 V 的包围要求？',['D','A','B'],1,'A has margins 3, 3, 1, 1.','A 的四侧余量是 3、3、1、1。'],
['Which metal layer fails initially?','初始版图中哪一层失败？',['M2','M1','Both · 两层'],0,'C starts at y = 8, above V.','C 从 y = 8 开始，位于 V 上方。'],
['How many markers does the starter have?','初始布局有多少个标记？',['0','1','4'],1,'Only the V and M2 check fails.','只有 V 对 M2 的检查失败。'],
['C starts at y = 3. What is the bottom margin?','C 的下界为 3，下侧余量是多少？',['2','1','0'],2,'The two bottom edges coincide.','两个矩形的底边重合。'],
['What if every margin equals the limit?','每侧余量都等于门槛时结果如何？',['Pass · 通过','Fail · 失败','Unknown · 未知'],0,'The limit is inclusive.','等于门槛也满足规则。'],
['How tall must C be for a 2-high via with limit 2?','过孔高 2，门槛为 2，C 至少多高？',['5','6','4'],1,'2 + 2 + 2 = 6.','上下各留 2，加上过孔高度 2。'],
['One via fails on M2 along three edges. M1 passes. How many markers?','一个过孔在 M2 上三侧失败，M1 通过。标记有几个？',['3','2','1'],2,'Count failed via-layer pairs, not failed edges.','按失败的过孔与层组合计数。']]

let answers=JSON.parse(localStorage.getItem('via-q')||'{}'),qi=0
function choose(i){answers[qi]=i;localStorage.setItem('via-q',JSON.stringify(answers));quizUI()}
function quizUI(){
 let q=questions[qi],a=answers[qi],s=questions.filter((v,i)=>answers[i]===v[3]).length
 $('questions').innerHTML='<small>LAB 07   /   '+(qi+1)+' of 10</small><div class="row"><h2>'+L('Knowledge check','选择题自测')+'</h2><span class="mono">'+L('Correct','答对')+' '+s+' / 10</span></div><article><div class="actions">'+questions.map((q,i)=>btn(i+1,'qi='+i+';quizUI()',i===qi?'sel':answers[i]===undefined?'':answers[i]===q[3]?'good':'bad')).join('')+'</div><h3>'+q[+zh]+'</h3>'+q[2].map((s,i)=>btn('ABC'[i]+'　'+s,'choose('+i+')','opt '+(a===undefined?'':q[3]===i?'good':i===a?'bad':''))).join('')+(a===undefined?'':'<p>'+(a===q[3]?'✓ ':'× ')+q[4+Number(zh)]+'</p>')+'</article><br><div class="row">'+btn(L('Restart','重新开始'),'restart()')+btn(qi===9?L('Review','回顾'):L('Next →','下一题 →'),'qi=(qi+1)%10;quizUI()','primary')+'</div>'
}
function restart(){answers={};localStorage.removeItem('via-q');qi=0;quizUI()}
window.onhashchange=view;language()

