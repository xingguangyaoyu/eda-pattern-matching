# Pattern Matching 专题课程站

EDA Learning · Pattern Matching 专题的整合课程站（9 门课，中英双语，含影片、互动实验与课后自测）。

**在线访问**：<https://xingguangyaoyu.github.io/eda-pattern-matching/>

## 内容

| 编号 | 课程 | 主题 |
| --- | --- | --- |
| 01 | 边与多边形 | 从版图边提取多边形 |
| 02 | 单层边对：最小间距 | 单层同边间距检查 |
| 03 | 单层区域：最小宽度 | 单层图形最小宽度检查 |
| 04 | 从矩形到违规标记 | 测量并生成违规标记 |
| 05 | 芯片缺陷侦探：可复核的清单 | 标记复核与伪造清单核验 |
| 06 | 多层过孔包围 | 过孔对准与包围检查 |
| 07 | 多层交互：异层重叠对 | 异层图形重叠判定 |
| 08 | 分层布尔与 28nm DRC 签核 | 分层布尔运算与 DRC 规则 |
| 09 | 版图热点匹配与 D4 规范签名 | D4 群、规范签名与热点匹配 |

首页 `index.html` 提供学习路线与课程入口；每课页面 `lesson.html?id=<slug>` 由统一外壳渲染（影片/舞台、交互实验、课后自测）。

## 来源与许可

本站整合改编自 [`yongfu-li/eda-learning`](https://github.com/yongfu-li/eda-learning) 仓库 Pattern Matching 专题的 9 份来稿，课程内容版权归各位原作者所有。各课原始许可（MIT / CC BY 4.0 / CC BY）以对应 `lessons/<slug>/` 目录内随附的 LICENSE 或说明文件为准；外壳、模板样式与站点脚本仅做展示整合，不改变来稿内容的授权。

## 本地预览

```bash
python -X utf8 serve.py 8830   # 如仓库根目录没有 serve.py，可用 python -m http.server 8830
# 打开 http://127.0.0.1:8830/
```

## 目录

- `index.html`、`lesson.html`：专题首页与单课外壳
- `css/`、`js/`：外壳主题与渲染脚本
- `data/manifest.json`、`data/<id>.json`：专题与 9 门课的数据（课型、媒体、实验嵌入、自测题）
- `lessons/<slug>/`：各课来稿原样内容，以及作用域嵌入样式 `stage-embed.css` / `lab-embed.css`
- `favicon.*`、`.nojekyll`：站点资源与 GitHub Pages 配置
