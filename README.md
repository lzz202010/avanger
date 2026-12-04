# avanger · 高分刷题引擎

纯静态站点（无构建步骤），hash 路由 + Service Worker 离线缓存，可作为 PWA 添加到主屏幕。

- 在线地址：https://lzz202010.github.io/avanger/
- 本地预览：在项目目录执行 `python3 -m http.server 8336`，或双击 `启动avanger.command`

## 结构

- `index.html` / `style.css` / `app.js`：主界面与逻辑
- `data-*.js`、`writing-*.js`、`files.js`、`logic-notes-index.js`：题库与解析数据
- `figs/`：题目图片
- `e2/`：子应用（词汇 / 写作 / PDF 资料）
- `vendor/`：KaTeX、marked、html2canvas 等本地依赖
- `or/`：阅读题库卡片
- `sw.js` / `manifest.json` / `icon-*`：PWA 资源

## 部署

GitHub Pages 托管 `main` 分支根目录，改完直接 `git add -A && git commit && git push` 即自动重建。
