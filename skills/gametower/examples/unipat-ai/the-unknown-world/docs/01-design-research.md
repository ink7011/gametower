# THE UNKNOWN WORLD — 参考研究与机制提炼

> 研究日期：2026-11-29 · 方式：直接访问 + 真实浏览器交互（agent-browser / 无头 Chromium）+ 页面文本抓取
> 标注说明：**✅ 已验证** = 页面文本明确描述或浏览器实测；**◑ 部分验证** = 页面/说明可见但交互本体未能在无头环境渲染；**✗ 未验证** = 跳转、404 或无法确认，不计入设计依据。

## 1. 参考研究表

| Reference | Actual Interaction | Visual Technique | Why It Works | Potential Application to UniPat |
|---|---|---|---|---|
| **Memorables / Interactive Websites** ✅ [链接](https://memorabl.es/inspiration/interactive-websites) | 「Halftone Horizon」：光标在半调点阵上移动，点阵像透镜一样膨胀并在指针后方留下涟漪 ✅（[作品页](https://memorabl.es/work/halftone-horizon)明确描述 "cursor swells the dots like a lens, leaving ripples behind"）；「Colony Card」◑ 缩略图文案 "Start with one cell" + 像素细胞，机制细节页为空，标注部分验证 | 半调渐变、点阵密度变形、涟漪残影；细胞自动机像素扩散 | 光标不是"指针"而是**作用于环境的力**，物理反馈带来玩感与掌控感 | 光标靠近知识实体时"雾"被拨开、实体发光、涟漪扩散；未发现的实体保持暗态 |
| **Memorables 主站** ✅ [链接](https://www.memorabl.es/) | 分类浏览 Web / Interface / Motion / 3D / **Experimental** / Typography；「Shapes in Space」：照片沿深色 3D 走廊向消失点排列 ✅（缩略图描述）；「WebGL Image Transitions」：印刷品展开、图片成环、肖像像素化 | 透视走廊、几何图像过渡、超大字母作为主体 | 用**空间纵深**组织内容而非网格；字与图本身即地形 | 大号区域名沉在远景雾层里，作为"地形标签"；区域之间用纵深而非并列 |
| **BLUME Cafe** ✅ [链接](https://www.blume.cafe/) | 「Garden Anomaly」◑：官网指令 "MOVE MOUSE OVER THE BUBBLES IN THE GLASS TO INTERACT. MOUSEDOWN & MOVE TO ROTATE THE SCENE"（浏览器实测页面可见，WebGPU 场景在无头 Chromium 中一直 loading，未渲染）；「scale94」✅：移动鼠标后整页从倾斜 3D 透视回正（前后两张截图对比实测）；BLUME 描述其"masthead 的眼睛会回望、每个移动有 shader 反应、停留久了可能抛出谜题，没有 tooltip"；「Point Invaders」◑ 菜单是"可以开着飞船绕飞的一层甲板" | WebGPU/TSL 玻璃球与花园、光标驱动 shader、透视变换、飞船绕飞式菜单、97KB 程序化海底（Abyssal Garden） | **悬停即交互、拖拽即旋转、场景本身是界面**；隐藏发现奖励停留与好奇，不靠提示文字 | 拖拽世界带惯性、滚轮改变纵深；停留/靠近才揭示实体；把"秘密"做成真实知识点而非彩蛋贴纸 |
| **Three.js Discourse Showcase** ✅ [链接](https://discourse.threejs.org/c/showcase/7) | 「Europa Clipper」真实比例 3D 叙事；「Seek and Find with Tea in Hand」由 1,056,091 针脚构成的小镇里做寻物；「ProjectMOTO」Rapier 物理原型；「Hold the Home」手机当控制器；「THREE.SlugText」GPU 文字渲染；社区专帖《Keeping Browser 3D Scenes Lightweight on Modest Laptops》 | 真比例空间叙事、针脚材质、程序化生成、GPU 文字、性能讨论（InstancedMesh / LOD） | 世界可**被寻找**（seek-and-find），且性能克制是设计约束而非事后优化 | 用 Canvas 2D + 确定性布局实现"发现式"世界，不引入重型框架；知识实体按类型有不同字形标记 |
| **Awwwards** ✅ [画廊](https://www.awwwards.com/) + [SOTD 页](https://www.awwwards.com/sites/where-opportunity-takes-root) + **打开获奖站本体** ✅ [opportunity.waltonfamilyfoundation.org](https://opportunity.waltonfamilyfoundation.org/) | SOTD「Where Opportunity Takes Root」：Awwwards 描述 "reveals its insights piece by piece"，元素是 Loading Transition / Page Scroll / Scroll Transition / Infographics；实测滚动后出现章节标记 `[01]`、超大衬线命题、正文逐句淡入、顶部垂下一条细线与端点 | 单色（#E7E72B）+ 大号编辑式字体、滚动驱动的分段显现、细线作为进度/轨道 | **渐进揭示**：内容不是一次给全，而是随移动一层层浮现，读者有"走进去"的节奏 | 进入区域时不一次性铺出全部节点，而是随纵深/滚动分批点亮；章节式大标题嵌在世界中 |
| **Site of Sites** ✅ [链接](https://siteofsites.co/) | 616 个站点的策展标签：Creative coding / Experimental / **Scrollitelling** / Concept Website / Interactive / Big Type / Custom Code；例：There Are No Gardens on the Internet、Byotone（深色滚动叙事）、Betteroff、brik.space | 概念网站、滚动叙事、超大字、非常规导航、实验版式 | 非常规导航与"概念先行"是当代实验网页的核心，不是装饰 | 不设常规菜单：拖拽/滚轮/点击地标就是导航；用 trail 文本代替面包屑 |
| **Godly** ✗ [链接](https://godly.website/) | **重定向到 recent.design**（返回的是 Design feed + 招聘 + 多图 slides），godly 自身的作品与交互未能验证 | — | 不作为设计依据 | 无 |
| **Bruno Simon** ✅ [链接](https://bruno-simon.com/) | 站点自述 "Please drive around to learn more about me and discover the many secrets of this world"；实测页面文本列出：WASD/方向键驾驶、SHIFT 加速、SPACE 跳、ENTER 交互、**M 地图**、**拖拽移动摄像机**、**R 重生**、**成就/奖励/耳语**、WebGPU 不可用时降级 WebGL | 低多边形可玩世界、摄像机跟随、物理、隐藏秘密、成就系统 | **导航即玩耍，环境即界面**；非线性路径 + 发现奖励让"了解一个人/一个领域"变成探索行为 | 世界用移动代替菜单；知识点是"被发现"的；访问过的地标留下永久微光（成就感）；Esc/回溯返回世界 |
| **Dribbble** ◑ [链接](https://dribbble.com/) | 主站为静态视觉稿流（Popular / New & Noteworthy）；指定的 immersive-landing-page 深链返回 404，**具体沉浸式落地页合集未验证** | 静态 mockup、色卡筛选 | 按 Brief 要求仅作补充，优先级低于可运行的真实站点 | 仅参考"大氛围色块"比例，不采纳任何组件形态 |

## 2. 提炼出的交互原则（不是风格词，是机制）

1. **光标是力，不是指针** — 靠近拨开雾、实体膨胀、涟漪残影（Halftone Horizon / scale94 实测）。
2. **拖拽带惯性，滚轮改变纵深** — 世界被"推动"而非翻页；摄像机有缓动（Garden Anomaly 指令 / Bruno 拖拽摄像机）。
3. **渐进揭示** — 内容随移动分批点亮，章节式大标题嵌在环境里（Awwwards SOTD 实测）。
4. **环境即界面** — 无菜单网格；地标、路径、纵深承担导航（Bruno / Point Invaders / Shapes in Space）。
5. **发现感** — 未访问处保持暗态，停留或靠近才显形；访问过留下痕迹（Bruno secrets / Seek-and-Find / scale94 谜题）。
6. **字是地形** — 超大字沉在远景层，承担方位与叙事（Awwwards SOTD / Big Type / SlugText）。
7. **性能克制** — 用 Canvas 2D + 确定性布局，不为了"世界"两个字引入 WebGL 框架（Three.js 社区的性能讨论）。
8. **少提示** — 只有一行引导，其余靠探索习得（scale94 "No tooltips"）。

## 3. THE UNKNOWN WORLD — 原创艺术方向

不是星球、不是浮岛、不是 3D 地球、不是节点图、不是游戏 HUD。

**「雾中的知识地层」**：一片无边暖象牙色的雾，用户从雾的内部开始。7 个知识区域不是圆球，而是**边缘由噪声生成的不规则有机地层**，以不对称、不同大小、不同远近散布在纵深里；远景是巨大的衬线区域名（像地图上的地名印在空气中），中景是漂流尘埃与光晕，近景是知识实体。

**实体不是统一的圆点**：按研究数据类型给不同字形 —— 概念=墨环、技术=分叉细丝、公司=棱晶、产品/基准=菱片、商业模式=层叠条带、研究问题=缺口弧、风险=碎晶、因果链=连续线、传播=放射线。类型本身可读，不需要图例堆 UI。

**"未知"是真实状态**：初始只有中心产业闭环与几条隐约路径可见；实体在雾里低亮度，光标靠近才点亮并浮出标签；连接是发光的贝塞尔细线，只在相关实体被激活时生长出来；访问过的地标留下永久微光。探索=把世界从未知变成已知。

**进入区域是环境转换**：镜头俯冲进该地层 → 雾色按区域色改变（雾蓝 / 紫 / 珊瑚 / 薄荷 / 金）→ 区域名以超大字从远景推近 → 节点沿有机脊线分批显现，内容以章节式大段落渐进展开，可读性优先。

**阅读不是侧栏仪表盘**：用一块带有机波浪边缘的"阅读纱幕"从一侧漫入，承载定义、【事实】/【分析】要点、关联地标（点击即让镜头飞过去）、来源与原文入口。

**保留**：全局搜索（顶栏一行"低语"输入，结果点选后镜头飞向该实体）、8 条 Quest（世界中可追踪的点线路径）、来源库（排印式清单）、11 份原文阅读器、hash 深链。

**色板约束**：#F7F6F2 暖象牙底、#7CB8D4/#3A729B 雾蓝、#7663AA 紫、#E0B33C 金、#DE8A74 珊瑚、#6FC0A4 薄荷、#5A6B8C 蓝灰字。允许改变比例、明度与雾的浓度，但不用深色默认、不用霓虹、不用通用 AI 蓝紫渐变。

**技术**：原生 Canvas 2D（雾、粒子、地层、字形、连线、惯性）+ 少量 DOM 覆盖层（阅读纱幕、搜索、trail）。无框架、无后端、无运行时 AI 调用。数据与 11 份研究文档沿用 `data/atlas.json` 与 `research/*.md`。
