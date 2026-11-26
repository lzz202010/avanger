# avanger · 高分刷题引擎

纯静态站点（无构建步骤），hash 路由 + Service Worker 离线缓存，可直接作为 PWA 添加到主屏幕。

- 在线地址：https://lzz202010.github.io/avanger/
- 本地预览：双击 `启动avanger.command`，或 `python3 -m http.server 8336`

## 目录

- `index.html` / `style.css` / `app.js`：主界面与逻辑
- `data-*.js`、`writing-data.js`、`files.js`：题库数据
- `figs/`：题目图片
- `vendor/`：KaTeX、marked、html2canvas 等本地依赖
- `sw.js` / `manifest.json` / `icon-*.png`：PWA 资源
