import {phrases as old} from './lines.mjs';
export const phrases={
 start:['画面里只有一块金属。如果把它越拉越细，电脑怎么知道该在哪里报错？','Here is a single metal shape. If we make it thinner, how will the computer know when to flag it?'],
 marker:['把不符合规则的地方找出来，再记下图形、位置和原因。这条记录就叫违规标记。','Find a rule violation and record the shape and reason so that we can locate it. That record is a marker.'],
 minimum:['第一层金属的宽度下限是三格。这里的宽度，取矩形两条边中较短的一条。','Metal one has a minimum width of three. Here width means the shorter of the two rectangle dimensions.'],
 horizontal:['现在横向八格，纵向四格。短边是四，大于三，所以通过。','Eight units across and four high. The short side is four, above the minimum of three.'],
 shrink:['把右边向左拉，直到只剩两格。短边低于下限，出现一条红色的宽度标记。','Pull the right edge left until only two units remain. The short side is below the limit, so a red width marker appears.'],
 exact:['把宽度加回一格。三刚好等于下限，标记消失。这里判断的是严格小于。','Widen it by one. Three is exactly the limit, so the marker disappears. The comparison is strictly less than.'],
 height:['再把它横向拉长，纵向压到两格。即使看起来很长，高度不足也会被标记。','Stretch it sideways and reduce its height to two. It is long, yet its height still causes a marker.'],
 restore:['恢复高度。记住，移动矩形不改变短边，改变尺寸才可能改变宽度检查的结果。','Restore the height. Moving a shape preserves its short side. A resize can change the width check.'],

 pair:['加入同层的第二块金属。两块都够宽，为什么现在又出现了红色标记？','Add a second shape on the same layer. Both shapes are wide enough. Why is there a new red marker?'],
 projection:['先看左边的两条色带。它们是矩形在纵轴上的投影。只有共同部分长度大于零，才检查水平间距。','The bands at the left are projections onto the vertical axis. Check horizontal spacing only for a positive overlap.'],
 interval:['取较低的顶边，减去较高的底边。这里是五减二，等于三。两块有三格共同高度。','Subtract the higher bottom from the lower top. Five minus two gives three units of shared height.'],
 distance:['再看相对的两条边。右块从十一开始，左块在十结束。间距只有一格，低于两格的下限。','The right shape begins at eleven and the left ends at ten. The gap is one, below the required two.'],
 right:['往右挪一格。间距变成二，刚好达标。两块的位置变了，宽度仍然合格。','Move one unit right. A gap of two just passes. The widths remain valid.'],
 zero:['反过来，让两块左右相碰。水平间距等于零，这是一次有效测量，要记一条违规。','Bring the facing edges into contact. Zero horizontal distance is a real measurement and fails the rule.'],
 cross:['继续向左，直到第二块完全落在第一块里面。相减得到负数，本课把水平间距记作零。','Slide left until the second shape is fully inside the first. The subtraction is negative, so this lesson clamps the horizontal gap to zero.'],
 high:['再看上下相接。把第二块抬高，直到它的底边恰好碰到第一块的顶边。共同高度变成零。','Now raise the second shape until its bottom meets the top of the first. The shared height becomes zero.'],
 distinguish:['这次要跳过，不能填成零。上下没有共同高度，和左右间距为零，是两种不同的情况。','Skip this pair. No shared height is different from a measured horizontal gap of zero.'],
 diagonal:['向下挪一格，哪怕只有一格共同高度，也要重新计算水平间距。','Move down one unit. Even one unit of shared height brings the pair back into the spacing test.'],

 addD:['回到原来的间距，再加一块细长的金属 D。它只有一格宽，自己就会产生一条标记。','Restore the initial gap and add a thin shape D. Its width of one causes a marker on its own.'],
 addC:['再放入紫色的第二层金属。它要检查自己的宽度，但不和第一层的矩形比较水平间距。','Add purple metal two. Check its own width, but do not measure horizontal spacing against metal one.'],
 addV:['金色的是通孔。即使它在画面上盖住金属，也要单独读取通孔的宽度下限。','The gold shape is a via. Even when it covers metal on the screen, use the separate via width rule.'],
 grouping:['按图层分组。第一层有三个矩形，第二层只有一个。能组成间距候选对的只有第一层。','Group by layer. Metal one contains three rectangles and metal two only one. Only metal one can form spacing pairs here.'],
 matrix:['看右边的矩阵。跳过对角线上的自己，只看上三角，就能保证每对只检查一次。','In the matrix, skip the diagonal and read only the upper triangle. Each pair appears just once.'],
 three:['三个矩形组成三对。即使中间隔着其他图形，最左和最右的组合也在检查范围内。','Three shapes make three pairs. Even the outer two are included when a third lies between them.'],
 formula:['如果一层有一百个矩形，逐对枚举要比较四千九百五十次。能否提前排除一部分？','With one hundred rectangles on a layer, enumeration visits four thousand nine hundred and fifty pairs. Can we rule some out early?'],

 scanIntro:['把 B 往上移到和 A 上下相接。我们用一条从下往上的扫描线，找出真正需要测量的图形对。','Raise B until its bottom meets the top of A. Sweep upward to find the pairs that actually need a measurement.'],
 events:['每个矩形贡献两个事件。底边到达时加入活动集合，顶边到达时移出。按高度排序。','Each rectangle contributes two events. Enter at its bottom and leave at its top. Sort the events by height.'],
 enterA:['扫描线来到高度二。先遇到 A，集合还是空的，不用比较。把 A 放进去。','At height two, A arrives first. The set is empty, so there is no comparison. Insert A.'],
 enterD:['同一高度还有 D。它只需要和集合中的 A 比较。右边的矩阵点亮第一对。','D starts at the same height. Compare it only with A in the set. The first pair lights up in the matrix.'],
 leaveA:['到了高度六，先移出 A，再加入 B。如果反过来，就会错误地把仅在端点相碰的两块配成一对。','At six, remove A before adding B. Reversing the order would incorrectly pair intervals that meet only at an endpoint.'],
 enterB:['B 进入时，集合里只剩 D。所以检查 B 和 D，跳过 A 和 B。','When B enters, only D remains active. Check B with D and skip the pair A and B.'],
 leaveAll:['继续上扫，依次移出剩余图形。这次只测了两对，和逐对枚举的违规结论一致。','Sweep higher and remove the remaining shapes. Only two gaps were measured. The violation list agrees with enumeration.'],
 cost:['排序需要时间。之后每个候选对只访问一次。候选越少，节省的比较就越多。','Sorting takes time. Each candidate is then visited once. Fewer candidates mean more comparisons saved.'],
 dense:['把 B 放回同一排。所有纵向投影都重叠，三对都要比较。最坏情况下，比较次数仍按平方增长。','Return B to the row. Every pair overlaps vertically. All three comparisons survive. In the worst case the pair count is still quadratic.'],

 emitRows:['现在把命中的结果写成记录。先写宽度，再写间距。同一个图形可以出现在不同的记录里。','Write the hits into records, widths first and spacing second. A shape can appear in more than one record.'],
 fieldsD:['第一条指向 D。类型是宽度，图层是第一层金属，实测一格，下限三格，还差两格。','The first record identifies D. It is a width issue on metal one. The measured one is two below the required three.'],
 fieldsAB:['第二条指向 A 和 B。它们之间只有一格，下限是两格。想一想，把 B 右移两格能解决问题吗？','The next record links A and B. Their gap is one and the limit is two. What if we move B two units to the right?'],
 oneStep:['先移一格。原来的间距标记消失，只剩 D 的宽度问题。','Move right once. The original spacing marker disappears. Only the width issue on D remains.'],
 twoSteps:['再移一格。左边更宽了，右边却只剩一格。现在违规的是 B 和 D。','Move right once more. The left gap grows but the right falls to one. B and D now violate the rule.'],
 identity:['对比最开始和现在，都是两条标记，出错的图形对却变了。检查修复结果时，要核对类型、图层和图形编号。','The count is back to two, yet the failing pair changed. Compare type, layer and shape IDs when reviewing repairs.'],
 repair:['把 B 往回移一格，再把 D 加宽到三格。重查短边和相邻间距，标记列表清空了。','Move B back one unit and widen D to three. Rechecking widths and neighboring gaps clears the marker list.'],
 scopeEnd:['这里仅检查短边和同层水平间距。零标记只能说明这些规则通过了。现在轮到你自己修一次。','We checked short sides and horizontal spacing within a layer. Zero markers clears just these rules. Try a repair yourself.'],

 switched:['你消除了 A 和 B 的间距违规，但 B 又靠近了 D，新增一条间距标记。总数没变，位置变了。','The A and B gap is fixed, but B is too close to D. A new spacing marker replaced the old one. The count stayed the same.'],
 switchedBack:['你消除了 B 和 D 的间距标记，但 A 和 B 又靠得太近。数量没变，违规位置换了。','B and D now pass, but A and B are too close. The count stayed the same and the affected pair changed.'],
 abFixed:['A 和 B 的间距已经达标。这条间距标记消失了。','The A and B gap now passes. Its marker is gone.'],
 bdNew:['B 离 D 太近了。新增了一条间距标记。','B is too close to D. A new spacing marker appears.'],
 fixedWidth:['短边现在已经达标，原来的宽度标记消失了。','The short side now passes. The width marker has been cleared.'],
 changed:['有的标记消失了，也有新的标记出现。对照列表里的图形编号，看看变化发生在哪里。','Some markers disappeared and others appeared. Compare their shape IDs in the list.'],
 less:['你减少了违规。看一下还剩哪些记录，再决定下一步怎么改。','You reduced the violations. Check the remaining records before making another change.'],
 more:['这次调整又引入了违规。红色标记指向需要重新检查的位置。','This edit introduced a violation. The red markers show what needs rechecking.'],
 kept:['位置或尺寸变了。检查结果仍然指向相同的图形，注意实测值有没有变化。','The same shapes are flagged. Check whether their measured values have changed.'],
 clear:['当前图形的宽度和同层水平间距都已达标。','All visible widths and same-layer horizontal spacing checks pass.'],
 liveA:['先看当前的横向尺寸和高度。取较小的一个作为实测宽度，再和本层的下限比较。','Take the smaller of the current width and height, then compare it to the layer minimum.'],
 aFail:['短边小于下限，记一条宽度标记。','The shorter side is below the limit. Emit one width marker.'],
 aEqual:['短边恰好等于下限，通过检查。','The shorter side equals the minimum. It passes.'],
 aGood:['短边大于下限，不产生宽度标记。','The shorter side exceeds the minimum. No width marker is needed.'],
 livePair:['检查你调整后的两个矩形。先求共同高度，再决定是否计算水平间距。','For your rectangles, compute the shared height first. This decides whether to measure a gap.'],
 liveLayers:['保留你调整过的图形，继续按各自的图层检查短边。','Keep your edits and check every short side using the rule of its own layer.'],
 liveScan:['按照你现在的坐标重新排列扫描事件。图形的位置不同，进入和退出集合的顺序也可能改变。','Sort the sweep events again using your coordinates. The entry and exit order can change.'],
 liveSweep:['看扫描线和活动集合。新图形只和此时仍在集合里的同层图形配对。','Watch the sweep and active set. Each arriving shape is paired only with active shapes on the same layer.'],
 ties:['如果两条边的高度相同，先移出，再加入。这样就排除了只有端点相接的情况。','At equal heights remove ending intervals before adding starting ones. This excludes mere endpoint contact.'],
 liveRecord:['按类型、图层、图形编号、实测值和下限逐项核对当前的标记。','Check the type, layer, shape IDs, measured value and limit of each current marker.']
};
for(const k of ['skip','touch','fail','equal','pass','none','both','widths','spaces','incremental','worst','dFail','dEqual','dPass'])phrases[k]=old[k];
for(let n=0;n<=8;n++)phrases['all'+n]=old['all'+n];
for(let n=0;n<=22;n++)phrases['gap'+n]=old['gap'+n];
for(let n=0;n<=3;n++)phrases['pairs'+n]=['三个同层组合中，实际需要测量 '+n+' 对。','Of three same-layer pairs, '+n+' need a measurement.'];
for(const id of ['A','B','D']){
 phrases['in'+id]=[id+' 到达底边，和活动集合里的图形比较，然后加入集合。',id+' enters. Compare with active shapes and insert it.'];
 phrases['out'+id]=[id+' 到达顶边，从活动集合移出。',id+' reaches its top and leaves the active set.'];
}

for(const k of ['tuple','minProof','strict','bottom','top','boundary','order','subtract','distinction','skippedMath','via','threshold','complexityW','fields','deficit','compareKeys','resize','zeroAudit'])phrases[k]=old[k];
phrases.noOverlap=['A 和 B 在纵向已经没有正长度的重叠。这一对从候选里移除了，间距留空。','A and B no longer overlap vertically. Remove the pair and leave the gap empty.'];
phrases.bdFixed=['B 和 D 不再违反间距规则。再看看是否还有其他标记。','B and D no longer break the spacing rule. Look for any remaining markers.'];
phrases.same=['这次调整后，违规记录的数目和涉及的图形都没变。对照实测值和下限，看看还差多少。','The marker count and shape IDs stayed the same. Compare the measurements with the limits.'];
for(let n=0;n<=2;n++)phrases['new'+n]=['这一步新增 '+n+' 对候选。','This step adds '+n+' candidate pairs.'];

for(const id of ['A','B','D','C','V']){
 phrases['mark'+id]=[id+' 的短边低于所在图层的下限。看高亮记录中的实测值。',id+' is too narrow for its layer. Read the measured short side in the highlighted record.'];
}
for(const [a,b] of ['AB','AD','BD']){
 phrases['mark'+a+b]=[a+' 和 '+b+' 在纵向有重叠，水平间距低于下限。',a+' and '+b+' overlap vertically. Their horizontal gap is below the minimum.'];
}
for(let n=1;n<=5;n++)phrases['missing'+n]=['这条记录还差 '+n+' 格才能达标。','The shortfall for this record is '+n+(n===1?' unit.':' units.')];
