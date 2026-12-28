# Linx Lab · 综合型强交互创意个人网站

基于 **Vite + React 18 + TypeScript + Tailwind CSS + Framer Motion** 搭建，支持深浅双主题（默认深色未来感 + 暖白编辑风）。

## 包含模块

- **首屏强交互**：实时响应鼠标牵引与点击脉冲的 Canvas 粒子连线场、实时本地时钟、快捷复制邮箱
- **全局命令面板**：按 `Ctrl + K`（Mac 为 `Cmd + K`）快速跳转模块、搜索项目/论文/笔记、切换主题
- **关于与经历**：Bento 信息卡片、数据概览、技术栈无限滚动跑马灯、时间线
- **精选作品集**：分类筛选（带弹簧切换动画）、3D 倾斜 + 聚光灯悬停卡片、项目详情弹窗
- **论文与研究**：按 `Conference / Journal / Preprint` 筛选、一键打开 BibTeX 引用弹窗并复制
- **博客与数字花园**：实时搜索、侧边沉浸式阅读器（支持代码片段与引用块）
- **交互实验室（Playground）**：
  - 粒子力场（引力/斥力切换、力度调节、炸裂脉冲）
  - 弹簧物理（拖拽体验 `stiffness` / `damping` 并一键复制 Framer Motion 参数）
  - 交互波纹矩阵（鼠标作为波源驱动点阵起伏）

## 本地运行

```bash
npm install
npm run dev
```

打开浏览器访问 `http://localhost:5173`。

## 构建生产版本

```bash
npm run build
npm run preview
```

## 快速替换成你的个人信息（内置可视化管理后台）

访问 `http://localhost:5173/#admin`（或点击页面右上角「管理」按钮 / 按 `Ctrl + K` 搜索「管理后台」），默认口令为 `123456`（可在后台「备份与安全」修改或关闭）。

* **本地开发模式**：后台的所有增删改查会自动写入 [public/data/site-content.json](./public/data/site-content.json)，上传的头像会自动保存到 `public/uploads/`，执行 `npm run build` 时自动打包进生产产物。
* **静态部署模式**：支持浏览器本地缓存编辑，并提供「一键导出 / 导入 `site-content.json`」用于备份与同步。
