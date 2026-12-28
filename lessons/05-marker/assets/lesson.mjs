export const id='marker05',issue=88,file='tiny_patterns.json',modulePath='learn_pattern_matching/module02-03-marker-emit';
export function content(T,s,m){
 const skip=T('跳过','skip'),pair=q=>q.shapes.join('–')+' '+(q.value??skip);
 return {
 kicker:'PATTERN MATCHING   /   05',title:T('一次检查，留下几条标记？','How many markers will remain?'),
 tip:T('拖动 B 改变间距，选中 D 后拉宽白色把手。动画会接着检查你改过的版图。','Drag B to change the gap. Select D and pull its handle. The checks follow your edits.'),
 chapters:T(['识别图形和图层','测量矩形的短边','比较 A、B 的间距','遍历同层图形对','生成标记列表','解读检查结果'],['Identify the layers','Measure short sides','Inspect the A–B gap','Scan same-layer pairs','Emit the marker list','Interpret the report']),
 examples:T(['教材原例','只修宽度','只修间距','两项都达标'],['Textbook','Fix width','Fix gap','Both pass']),
 stats:[[T('D 的短边','D short side'),m.widths[2].value],[T('A–B 间距','A–B gap'),m.pairs[0].value??skip],[T('宽度 + 间距','Width + space'),m.w+' + '+m.p],[T('标记总数','Markers'),m.markers.length,m.markers.length>0]],
 note:T('每一行都是可以追溯到版图的命中记录。点击一行回到对应的测量步骤。绿色是第一层金属，紫色是第二层金属，黄色是通孔。','Every row can be traced to the geometry. Select a record to revisit its check. Green indicates M1, violet indicates M2 and gold indicates the via.'),
 headers:['type','layer','shapes','value','limit'],
 rows:m.markers.map(q=>[q.type==='width'?1:q.shapes.includes('A')&&q.shapes.includes('B')?2:3,q.type,q.layer,q.shapes.join(' · '),q.value,q.limit]),
 detail:T('水平间距','Horizontal gaps')+'　'+m.pairs.map(pair).join('　/　')+'　 ·  '+T('短边','Short sides')+'　'+m.widths.map(pair).join('　'),
 quiz:[
 [T('原例中 D 为 1 × 6，最小宽度为 3。标记的 value 是多少？','D is 1 × 6 with a minimum width of 3. What is the recorded value?'),['3','6','1'],2,T('value 是实测短边 1，limit 才是规则下限 3。','The measured short side is 1. The limit is 3.')],
 [T('将 B 左边移到 12。A 右边在 10，下限为 2，产生几条 A–B 标记？','B begins at 12 and A ends at 10. The limit is 2. How many A–B markers?'),['0','1','2'],0,T('水平间距正好等于下限，只在严格小于下限时命中。','The gap equals the limit. Only values strictly below it match.')],
 [T('把 B 上移，直到它的底边与 A 顶边齐平，如何处理这对图形？','Move B up until its bottom meets the top of A. How is this pair treated?'),T(['间距为零','跳过','按宽度计'],['Zero gap','Skip','Count as width']),1,T('纵向重叠长度为零，不进入水平间距检查。','The vertical overlap has zero length. The pair is skipped.')],
 [T('一条间距标记对应几个图形？','How many shapes does a spacing marker reference?'),['1','2','3'],1,T('两个图形共同决定一个间距，保留两个标识即可追溯。','Two shapes define a single gap. Keep both IDs for traceability.')]],
 articles:[
 [T('从命中到标记','From match to marker'),T('原例中，D 的短边为 1，小于 M1 的宽度下限 3。A 和 B 在纵向有重叠，水平间距只有 1，小于下限 2。两种检查各命中一次，合并后得到两条记录。','In the reference case D measures 1 against the M1 width minimum of 3. A and B overlap vertically, with a horizontal gap of 1 against a limit of 2. Each test emits one record.')],
 [T('为什么有时显示跳过？','Why skip a pair?'),T('先求纵向区间的交集。若交集长度不大于零，这一对不参与水平检查。有正长度的重叠后，再计算右侧图形的左边界减去左侧图形的右边界。相碰或重叠的水平间距都记作零。','Intersect the vertical intervals first. Nonpositive overlap skips the pair. Otherwise subtract the left shape’s right edge from the right shape’s left edge. Clamp a negative result to zero.')],
 [T('修好一处，另一处会变吗？','Can a fix create another hit?'),T('保留原例的尺寸，把 B 向右移两格。A–B 的间距变为 3，但 B–D 只剩 1。标记数量可能相同，涉及的图形却变了。比较列表中的 shapes 字段。','Move B right by two units from the initial case. A–B grows to 3 while B–D drops to 1. The count stays the same, but the shapes field identifies a different pair.')],
 [T('本课检查的范围','Scope of the check'),T('所有矩形按各自图层检查短边。M1、M2 各自检查所有无序图形对的水平间距。通孔参与自身宽度检查，跨层包围留到后续课程。标记为空不能证明完成工艺签核。','Widths use each rectangle’s layer limit. M1 and M2 are checked separately over unordered pairs. Vias receive width checks. Cross-layer enclosure comes later. An empty list alone cannot establish sign-off.')]]
 };
}
