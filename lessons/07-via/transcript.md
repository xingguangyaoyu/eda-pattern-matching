# Multi-layer via enclosure · 多层过孔包围检查

**00:01** These two metal tracks cross. Are they connected?  
两条金属走线交叉了。它们连通了吗？

**00:05** Tilt the chip. One track runs above the other.  
倾斜芯片，看见了吗？两条走线位于不同高度。

**00:08** To connect the layers, we need a tiny conducting link called a via.  
要连接这两层，需要一个微小的导电结构，叫作过孔。

**00:13** Watch the signal climb from metal one to metal two.  
观察信号如何从第一层金属传到第二层。

**00:17** During fabrication, the layers may shift slightly out of alignment.  
制造过程中，不同层之间可能出现微小的对准偏差。

**00:22** Extra metal around the via gives us room for that shift.  
过孔周围多留一些金属，就能为这种偏差留出余量。

**00:26** We call this extra margin enclosure.  
这个金属向外延伸的余量，称为包围量。

**00:30** How can a layout tool find a missing margin?  
版图工具怎样找出包围量不足的位置？

**00:33** It looks for a geometric pattern across three layers.  
它会在三个层上寻找一种几何关系。

**00:37** Here is the original practice layout. Find the gold square.  
现在看原始练习版图。找到金色方块。

**00:42** That's via V. Its lower left corner is at five, three.  
这是过孔 V。左下角坐标是 (5, 3)。

**00:47** Its upper right corner is at seven, five.  
右上角坐标是 (7, 5)。

**00:51** The via is two units wide and two units tall.  
过孔宽 2 个单位，高 2 个单位。

**00:55** Our example requires one extra unit on every side.  
这个示例要求每一侧至少多留 1 个单位。

**00:59** Expand the square by one. The dashed outline is the required region.  
将方块向外扩展一格。虚线框就是需要覆盖的区域。

**01:04** It runs from four, two to eight, six.  
它从 (4, 2) 延伸到 (8, 6)。

**01:08** First, project that outline down onto metal one.  
先把虚线框向下投影到第一层金属。

**01:12** Three rectangles are candidates. Only A is under the via.  
有三个候选矩形，只有 A 位于过孔下方。

**01:17** Measure left and right. Five minus two, and ten minus seven.  
先量左右两侧。左侧是 5 减 2，右侧是 10 减 7。

**01:23** That gives three units on each side.  
左右两侧各有 3 个单位的余量。

**01:26** At the bottom and top, the margins are both one.  
下侧和上侧的余量都是 1。

**01:29** The smallest margin is one. Equality passes.  
最小余量为 1。等于门槛也能通过。

**01:34** Now ride the same outline up to metal two.  
现在跟着同一个虚线框升到第二层金属。

**01:38** Rectangle C starts at row eight. The via ends at row five.  
矩形 C 从第 8 行开始，过孔顶边只到第 5 行。

**01:43** There's a three-unit gap. C misses the via entirely.  
中间还隔着 3 个单位，C 完全没有覆盖过孔。

**01:47** The checker flags one failure for V on metal two.  
检查器为过孔 V 在第二层金属上记录一项违规。

**01:51** One failed layer gives one marker, even if several sides fail.  
对同一过孔，即使多侧违规，每个失败层也只记一个标记。

**01:56** Let's repair the layout. Slide C down by four rows.  
动手修复版图。将 C 向下移动 4 行。

**02:01** Now the shapes overlap. Is that enough?  
现在两个图形有了重叠。这就够了吗？

**02:05** Move down one more row. C covers the entire via.  
再下移一行。现在 C 完全覆盖了过孔。

**02:09** But their bottom edges coincide. The bottom margin is zero.  
但两条底边重合，下侧余量为零。

**02:14** One final step brings the bottom of C to row two.  
最后再下一格，让 C 的底边到达第 2 行。

**02:18** Read the margins in order. Left one, right seven, bottom one, top one.  
按顺序读出余量。左 1、右 7、下 1、上 1。

**02:24** Both layers pass. The marker disappears.  
两层都通过，违规标记消失了。

**02:28** Try a stricter rule. Raise only the upper layer's minimum to two.  
试试更严格的规则。只把上层的最小包围量提高到 2。

**02:33** Three sides fall short, but we still get just one marker.  
三侧余量不足，但仍然只有一个标记。

**02:38** Can sliding C alone solve this?  
只移动 C 就能解决吗？

**02:41** The via needs two units above and below. That's six rows in total.  
过孔上下各需要 2 个单位的余量，合计需要 6 行。

**02:47** C is only four rows tall. We have to change its size.  
C 只有 4 行高。必须改变它的尺寸。

**02:51** Extend C to the left, down, and up by one unit each.  
把 C 向左、向下、向上各扩展 1 个单位。

**02:55** The smallest margin is now two. Both layers pass again.  
现在最小余量为 2。两层再次通过。

**03:00** In Python, test every candidate on one layer.  
在 Python 中，逐个检查同一层的候选矩形。

**03:04** One rectangle must cover the entire expanded square.  
必须有一个矩形独自覆盖整个扩展方框。

**03:08** Repeat for the other layer. Count the failed checks.  
在另一层重复检查，再统计失败次数。

**03:13** Open the lab and move the via. Which layer fails first?  
进入实验，移动过孔。哪一层会先失败？

**03:18** Remember the pattern. One via, two independent checks, four sides each.  
记住这种模式。一个过孔，两层独立检查，每层检查四侧。

