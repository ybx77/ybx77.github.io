# ybx77.github.io

个人站点。纯静态页面，推送 `main` 后由 GitHub Pages 直接发布，无构建步骤。

线上地址：<https://ybx77.github.io>

## 结构

- `index.html` — 首页结构、样式与交互，全部内联
- `posts/` — 独立文章页，每篇一个 HTML 文件
- `assets/fonts/` — 自托管字体，避免依赖 Google Fonts
  - `instrument-serif*.woff2` 拉丁文标题
  - `jetbrains-mono.woff2` 等宽标签
  - `noto-serif-sc-600.woff2` 中文标题，按页面用字裁剪的子集

## 本地预览

```bash
python3 -m http.server 8080
# 浏览器打开 http://localhost:8080
```

## 修改内容

- 项目条目：`index.html` 中的 `PROJECTS` 数组（中 / 英 / 日三语字段）
- 界面文案：同一文件中的 `UI` 对象
- 技术标签：`STACK` 数组
- 本站信息：`UI` 中的 `colophon`
- 文章列表：`index.html` 中 `id="notes"` 段落里的 `.post-row`
- 新文章：复制一份 `posts/dns-setup.html` 改内容，然后在首页笔记段落加一行链接

## 字体子集

中文标题使用 `assets/fonts/noto-serif-sc-600.woff2`，只包含页面标题里出现的字。新增标题用字后如果发现字形回退到系统字体，用下面的命令重建（先把所有标题文案放进 `display.txt`）：

```bash
python3 -m fontTools.subset /usr/share/fonts/opentype/noto/NotoSerifCJK-SemiBold.ttc \
  --font-number=2 --text-file=display.txt --flavor=woff2 \
  --output-file=assets/fonts/noto-serif-sc-600.woff2 \
  --layout-features='*' --no-hinting --desubroutinize
```

正文与项目描述使用系统字体，不需要子集。

## 发布

```bash
git add -A
git commit -m "Update site"
git push origin main
```

GitHub Pages 会自动重建，通常一分钟内生效。

## 相关项目

更多仓库见：<https://github.com/ybx77>
