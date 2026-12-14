# AGENTS.md — avanger 项目地图（给 AI / 新接手的人）

一句话：**纯静态刷题站**（无构建、无框架），hash 路由 + Service Worker 离线缓存，GitHub Pages 托管 `main` 根目录。

- 线上：https://lzz202010.github.io/avanger/
- 仓库：https://github.com/lzz202010/avanger
- 当前版本：见 `version.json`；本地数据 schema：IndexedDB `ultimate` = **v1**

## 目录地图

| 路径 | 内容 | 是否发布 |
|---|---|---|
| `index.html` | 唯一入口，引 8+2 个带 `?v=` 的资源 | ✅ |
| `app.js` | 主逻辑：路由、题库加载、答题/账本/设置、判分 | ✅ |
| `files.js` | `window.UFILES` / `window.UMETA`：科目、考点、套卷清单 | ✅ |
| `data-math.js` `data-logic.js` `data-gk.js` | 题库数据（1–2MB/个） | ✅ |
| `data-math-formulas.js` `logic-notes-index.js` `writing-method-data.js` | 公式/笔记索引/写作方法数据 | ✅ |
| `style.css` `writing.css` `e2-native.css` | 样式 | ✅ |
| `or.js` `or/` | 阅读题库卡片（`or-data.js`、`or-solvers.js`） | ✅ |
| `writing.js` `writing-data.js` | 写作模块 | ✅ |
| `e2/` | 子应用（词汇 / 写作 / PDF），自带 `index.html`、`sw.js`、`pdf/` | ✅ |
| `lastmile/` | 「临场 · LAST MILE」考前冲刺独立 PWA：自带 `index.html`/`sw.js`/`manifest`，题库 `bank.js` 由 `scripts/build-lastmile.mjs` 从主站数据生成 | ✅ |
| `figs/` | 题目图片（约 2680 个） | ✅ |
| `vendor/` | KaTeX、marked、html2canvas 本地依赖 | ✅ |
| `sw.js` `manifest.json` `icon-*` | PWA 资源 | ✅ |
| `patches/` | 运行时补丁：`math-bundle.js`、`logic-bundle.js`、`writing-bundle.js`、`math-plus.js`、`logic-plus.js`、`writing-plus.js`、`e2-plus.js`（后三个为补丁包 Plus 产物） | ✅ |
| `scripts/` | 补丁打包与版本号脚本（`build-patches.mjs`、`build-plus-patch.mjs`、`build-logic-plus.mjs`、`build-writing-plus.mjs`、`build-e2-plus.mjs`、`bump.mjs`） | ✅ |
| `_materials/` | 本地素材（约 460MB，不发布）：`01-真题与笔记/`、`02-课程讲义/`（含 写做做、英语二 讲义）、`03-题库/`、`04-补丁源/`（`补丁包`、`补丁包plus`）、`05-杂项/` | ❌ git 忽略 |
| `启动avanger.command` | 本地预览脚本（python3 http.server 8336） | ❌ git 忽略 |

## 数据流

```
index.html → files.js (U.FILES/UMETA) → app.js
                                        ├─ 按科目动态插入 data-<subj>.js?v=...
                                        ├─ 写作: writing-data.js → writing-method-data.js → writing.js
                                        ├─ 阅读卡: vendor/marked → or/or-data.js → or/or-solvers.js → or.js
                                        └─ e2 子应用: e2/index.html（独立入口）
```

## 版本戳分布（改动前必查）

| 位置 | 现状（`node scripts/bump.mjs <tag>` 一键同步） |
|---|---|
| `index.html` | `?v=26120414` ×5（图标 / manifest / 页头 logo）、`?v=26121410` ×8（app.js、style.css、files.js、writing.css、e2-native.css 等） |
| `manifest.json` | 3 个图标 `?v=26120414` |
| `app.js` | 字面量 3 处 + `const v='?v=26121410'`（其余靠 `UFILES.b` 拼） |
| `sw.js` | `CACHE = 'avanger-26121410'` |
| `e2/sw.js` | `CACHE = 'e2-v26'`（e2 页面 `?v=26`，改 e2 文件必须两者同升） |

补丁 URL 一律用 `window.UFILES.b` 动态拼接（`files.js` 里 `"b"` 字段），改版本必须跑 `bump.mjs`，否则手机上会命中旧补丁缓存。

## 常用命令

```bash
python3 -m http.server 8336        # 本地预览（或双击 启动avanger.command）
git add -A && git commit -m "..." && git push   # 发布：Pages 自动重建（约 1 分钟）
```

## 禁区

- **不要改 `data-*.js` 的字段结构**（`qs[].id/stem/c1/c2/ans/t/kind` 等）——手机端 IndexedDB 存着旧数据，没有迁移逻辑。
- **不要改 localStorage key**：`e2.manual`、`e2.myans`、`e2.notes.v1`、`e2.vocab.v1`、`e2.wr2.*.v1` 等，改了就是老用户数据丢失。
- **不要把 `_materials/` 加进部署集**：里面是课程 PDF 与补丁源，约 460MB 且不应公开。
- 补丁：用 `node scripts/build-patches.mjs` 将 `_materials/04-补丁源/补丁包/` 合并编译为 `patches/math-bundle.js`、`patches/logic-bundle.js`、`patches/writing-bundle.js`，由 `app.js` / `writing.js` 运行时覆盖加载，不改 `data-*.js`。用 `node scripts/bump.mjs <tag>` 同步全部版本号。
- 补丁包 Plus（`_materials/04-补丁源/补丁包plus/`）：
  - 数学 `node scripts/build-plus-patch.mjs` → `patches/math-plus.js`（`window.AV_MATH_PLUS`）
  - 逻辑 `node scripts/build-logic-plus.mjs` → `patches/logic-plus.js`（`window.AV_LOGIC_PLUS`）。**逻辑命中 Plus 就直接用「通透解析」替换常规解析**（`formatSol()` 里 `subj === 'logic'` 提前返回）
  - 管综写作 `node scripts/build-writing-plus.mjs` → `patches/writing-plus.js`（`window.AV_WR_PLUS`，2021–2026 有效；论证选题板 + 论说双链）
  - 英语二 `node scripts/build-e2-plus.mjs` → `patches/e2-plus.js`（`window.AV_E2_PLUS`：阅读最小依据 200、完形锚点 200、写作词块 18 + 16 年反查）
- **e2 子应用自带 Service Worker**：改 `e2/` 下任何文件后必须同时改 `e2/sw.js` 的 `CACHE = 'e2-vNN'` 与 `e2/*.html` 里的 `?v=`（SW 的 `asset()` 忽略 `?v`，只认 CACHE 版本）。
- **lastmile 也是独立 SW 作用域**：主站 `sw.js` 的 fetch 里显式跳过 `lastmile/` 前缀（避免两套缓存互相污染）；改 `lastmile/` 任何文件必须同时升 `lastmile/sw.js` 的 `key = 'lastmile-vN'`，否则手机端装到主屏的临场会一直用旧缓存。

## 常见任务 → 去哪改

| 想改 | 文件 |
|---|---|
| 首页/导航/路由 | `app.js`（路由表）+ `index.html`（`<nav>`） |
| 增删考点/套卷 | `files.js` 的 `UMETA`，题库内容在对应 `data-*.js` |
| 答题/判分/计时 | `app.js`（`elasticSec`、判分相关函数） |
| 逻辑解析正文 | `patches/logic-plus.js`（`_materials/04-补丁源/补丁包plus/logic/*.json` 编译）+ `app.js` 的 `renderLogicPlusHero()` |
| 逻辑年度命题骨架 | `app.js` 的 `logicYearMapHtml()`，数据来自补丁包 `meta.macroOverview`（`.lg-map` 样式） |
| 英语阅读/完形判读 | 主站：`e2-slice.js` 的 `plusHtml()`（`.e2s-plus` 在 `e2-slice.css`）；打印版子应用：`e2/app.js` 的 `plusPanelHtml()`（`.ap` 在 `e2/style.css`）；数据均来自 `patches/e2-plus.js` |
| 英语写作选块 | `e2/writing.js` 的 `renderChunks()`（路由 `#/chunks`）+ `.chk/.chy` 样式在 `e2/writing.html` |
| 管综写作选题板/双链 | `writing.js` 的 `renderLzPickBoard()` / `renderLsPlus()` + `.wp-*` 样式在 `style.css` |
| 练习页左右分屏 | `app.js` `viewSession()` 的 `bodyL`/`bodyR`（题目+选项 / 解析）与 `style.css` 的 `.qleft/.qright/--qsplit`（可拖动，双击复位） |
| 写作模块 | `writing.js` + `writing-data.js` + `writing.css` |
| 词汇/子应用 | `e2/`（独立入口，自带样式与 SW） |
| 临场（lastmile）题库与卡片 | `lastmile/deck.js` 选卡 → `node scripts/build-lastmile.mjs` 生成 `bank.js`；`node scripts/test-lastmile.mjs` 自测；页面逻辑在 `lastmile/main.js` |
| 主题/字号 | `style.css` 顶部变量 + `index.html` 里的 `data-style` 初始化脚本 |
| PWA 缓存策略 | `sw.js`（导航 network-first，静态资源 cache-first） |
