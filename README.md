# 李炳蔚（Bingwei Li）个人学术主页

零构建依赖、零外部 CDN/字体依赖的纯静态中英双语个人学术主页。所有样式、脚本、图标和头像均在本地目录内，**在中国大陆网络环境下无需 VPN 即可极速加载**，手机微信内打开同样顺畅。

## 功能特性

- **中英双语实时切换**：右上角一键切换 `中文 / EN`，支持 URL 参数直达（`?lang=zh` / `?lang=en`），并自动记住语言偏好。
- **论文筛选与引文工具**：支持按全部 / 第一作者 / SSCI·SCI / CSSCI 筛选及关键词实时搜索；7 篇已发表 SSCI/SCI 论文直达官方 DOI，支持一键复制 APA 引文及展开复制 BibTeX。
- **浅色 / 深色模式**：古典学术纸感浅色主题与护眼深色主题自由切换。
- **一键打印 / 导出简历 PDF**：内置 `@media print` 排版样式，点击侧边栏“打印 / 导出简历 PDF”即可生成整洁的学术简历。

## 目录结构

```text
bingwei-li-homepage/
├── index.html          # 页面结构与学术 SEO 元信息
├── styles.css          # 学术排版样式、响应式布局与打印样式
├── data.js             # 所有中英文简历数据与论文条目（日后更新只改此文件）
├── app.js              # 双语渲染、筛选搜索、BibTeX 展开与主题切换逻辑
├── assets/
│   ├── avatar.jpg      # 个人肖像照片
│   └── favicon.svg     # 网站图标
└── README.md           # 使用与部署说明
```

## 国内免 VPN 上线部署（推荐方案）

> **注意避坑**：GitHub Pages（`*.github.io`）、Vercel（`*.vercel.app`）与 Cloudflare Pages 默认域名（`*.pages.dev`）在国内直连经常不稳定或无法访问；Gitee Pages 也已停止个人免费服务。

### 方案一：腾讯云 EdgeOne Pages（最简单，1 分钟免费上线、国内免 VPN 直连）

1. 打开腾讯云 EdgeOne Pages 官网：<https://edgeone.ai/pages>（或登录腾讯云控制台搜索 **EdgeOne Pages**）。
2. 登录后点击新建项目，选择 **直接上传 / Drag & Drop（本地上传）**。
3. 直接将整个 `bingwei-li-homepage` 文件夹，或旁边的压缩包 `bingwei-li-homepage-deploy.zip` 拖入上传区，点击部署。
4. 几秒后即可获得一个自带 HTTPS 的公开链接，**国内电脑、手机、微信内均无需 VPN 直接打开**。

### 方案二：阿里云 ESA Pages（同样支持国内直连与免费额度）

1. 登录阿里云控制台，进入 **边缘安全加速 ESA → Pages**。
2. 选择直接上传静态目录/压缩包（或绑定代码仓库，无需构建命令），即可获得公开 HTTPS 访问网址。

### 进阶：绑定个人专属学术域名（可选）

如果希望网址更正式（例如 `https://bingweili.com`）：
1. 在腾讯云 / 阿里云注册个人域名（通常几十元/年）。
2. 在 EdgeOne Pages 或阿里云 ESA 项目设置中绑定自定义域名：
   - 走**中国大陆境内节点**极速访问：按指引免费提交工信部 ICP 备案（约 1–2 周）。
   - 走**海外/全球边缘节点**：无需 ICP 备案，国内大多数网络亦可直连访问。

## 日后如何更新论文或简历

只需编辑 `data.js`，保存后重新上传替换即可：
- **新增论文**：在 `publications` 数组顶部新增一条对象（包含 `title`、`authors`、`journal`、`doi`、`apa`、`bibtex` 等字段）。
- **更新录用/在审稿件**：修改 `underReview` 对象。
- **更新个人简介、项目或审稿期刊**：修改 `about`、`projects`、`service` 或 `education`。
