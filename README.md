# ybx77.github.io

个人站点。React + Vite 构建，产物是静态文件，GitHub Pages 直接发布 `main` 分支根目录。

线上地址：<https://ybx77.github.io>

## 结构

- `src/` — React 源码（`data.js` 是项目/文案数据，中英日三语）
- `src/components/vendor/` — Animate UI / React Bits / Magic UI 的组件源码（按其官方 copy-paste 方式引入）
- `index.html` + `assets/` — 构建产物（推送时与源码一起提交，Pages 直接伺服）
- `posts/` — 独立文章页
- `assets/fonts/` — 自托管字体

动效库：Motion、Liquid Glass React、NumberFlow、dnd kit、Bézier Easing（npm 真装）。

## 改内容 / 重新部署

```bash
npm install
# 改 src/data.js 或 src/App.jsx
npm run build
# 把 dist/index.html 与 dist/assets/* 拷到仓库根目录对应位置，连同源码一起提交推送
```

本地预览：`npm run dev`。
