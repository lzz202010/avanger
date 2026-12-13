# avanger · 高分刷题引擎

纯静态站点（无构建步骤），hash 路由 + Service Worker 离线缓存，可作为 PWA 添加到主屏幕。

- 在线地址：https://lzz202010.github.io/avanger/
- 本地预览：在项目目录执行 `python3 -m http.server 8336`，或双击 `启动avanger.command`

## 结构

根目录只放**要发布的站点代码**：

- `index.html` / `style.css` / `app.js`：主界面与逻辑
- `data-*.js`、`writing-*.js`、`files.js`、`logic-notes-index.js`：题库与解析数据
- `figs/`：题目图片
- `e2/`：子应用（词汇 / 写作 / PDF 资料）
- `vendor/`：KaTeX、marked、html2canvas 等本地依赖
- `or/`：阅读题库卡片
- `patches/`：运行时补丁（含 `math-plus.js`、`logic-plus.js`）
- `scripts/`：补丁打包与版本号脚本
- `sw.js` / `manifest.json` / `icon-*`：PWA 资源

本地素材（不发布、已被 git 忽略）统一放 `_materials/`：

| 目录 | 内容 |
|---|---|
| `01-真题与笔记/` | 管综逻辑真题笔记 01–08、历年真题加课笔记 |
| `02-课程讲义/` | 课程讲义 docx 汇总、写作全程班、数学/几何/代数点睛、写做做（52 份 PDF）、英语二讲义 |
| `03-题库/` | 新东方管综模拟卷及解析 |
| `04-补丁源/` | `补丁包/`（考场速解源）、`补丁包plus/`（通透解析源 + 审校脚本 + 预览页） |
| `05-杂项/` | type-lab 等实验页 |

## 素材更新后重建补丁

```bash
node scripts/build-plus-patch.mjs    # 补丁包plus/math → patches/math-plus.js
node scripts/build-logic-plus.mjs    # 补丁包plus/logic → patches/logic-plus.js
node scripts/build-writing-plus.mjs  # 补丁包plus/writing → patches/writing-plus.js
node scripts/build-e2-plus.mjs       # 补丁包plus/e2 → patches/e2-plus.js
node scripts/build-patches.mjs       # 补丁包 → patches/*-bundle.js
node scripts/bump.mjs <tag>          # 同步主站版本戳（e2 子应用另改 e2/sw.js 的 CACHE 与 e2/*.html 的 ?v=）
```

## 部署

GitHub Pages 托管 `main` 分支根目录，改完直接 `git add -A && git commit && git push` 即自动重建。
