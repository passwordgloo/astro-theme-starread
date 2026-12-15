<div align="center">
   <img src="/public/logo.png" alt="starread" border="0">
  <p>
    <img src="https://img.shields.io/npm/v/astro-theme-starread?logo=npm" alt="NPM Version">
    <img src="https://img.shields.io/npm/dy/astro-theme-starread?logo=npm&link=https%3A%2F%2Fwww.npmjs.com%2Fpackage%2Fastro-theme-starread
" alt="NPM Downloads">
    <img src="https://img.shields.io/github/last-commit/passwordgloo/astro-theme-starread?logo=github&labelColor=purple&link=https%3A%2F%2Fgithub.com%2Fpasswordgloo%2Fastro-theme-starread
" alt="Last Commit">
    <img src="https://img.shields.io/github/v/tag/passwordgloo/astro-theme-starread?logo=git" alt="GitHub Tag">
    <img src="https://img.shields.io/github/license/passwordgloo/astro-theme-starread?logo=github" alt="License">
</p>
  🏴󠁧󠁢󠁥󠁮󠁧󠁿 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/README.md">English Document</a> | 
  🇨🇳 中文文档 | 
  🇯🇵 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/READMEJA.md">日本語ドキュメント</a> | 
  🇰🇷 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/READMEKO.md">한국어 문서</a> | 
  🇷🇺 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/READMERU.md">Русская документация</a>
</div>

# Star Read - Astro博客主题

>既有星光般的璀璨，又不失简洁和高端感的Astro主题

## 🚀 特性

- 🎨 现代化UI设计
- 🔍 自动创建本地索引，支持本地离线搜索和Algolia联网搜索
- 📱 响应式设计，适配手机、PC
- 🌙 深色/浅色主题自动切换
- 🏷️ 标签和分类支持
- 📊 文章统计和作者信息展示
- 🗂️ 单一内容集合：由 frontmatter 的 `layout` 决定 blog / doc / post / page 版式
- 🔗 永久链接 + `translationKey`，语言切换可在 `/xxe3df` 与 `/en/3d84G3` 之间互相映射

## 📂 项目结构

```text
/
├── src/
│   ├── components/     # 组件文件
│   ├── content/        # Markdown 内容
│   ├── layouts/        # 版式（blog / doc / post / page）
│   ├── lib/            # i18n、内容解析与永久链接
│   ├── pages/          # 页面路由
│   ├── search/         # 搜索实现（本地 / Algolia）
│   ├── styles/         # 样式文件
│   ├── types/          # 类型声明
│   └── index.ts        # 统一导出入口
├── scripts/            # 构建脚本（搜索索引、frontmatter）
├── public/             # 静态资源
└── dist/               # 构建输出
```

## 📦 安装

### 方法一：通过CLI工具初始化

| 包管理器       | 建议命令                                  |
|----------------|-------------------------------------------|
| pnpm / pnpx    | `pnpm dlx astro-theme-starread init` 或 `pnpx astro-theme-starread init` |
| npm (npx)      | `npx astro-theme-starread init`           |
| Yarn           | `yarn dlx astro-theme-starread init`（需 Yarn v2+） |

>[!note]
>我们提供了`create`命令，方便用户在指定文件夹创建主题

1. 创建项目： 根据您使用的包管理器，选择以下命令之一：

```bash
# 使用 pnpm
pnpm create astro-theme-starread my-blog

# 使用 npm
npx create-astro-theme-starread my-blog

# 使用 yarn
yarn create astro-theme-starread my-blog

# 使用 cnpm
cnpm init astro-theme-starread my-blog
```

2. 进入项目目录：

```bash
cd my-blog
```

3. 安装依赖：

```bash
pnpm install
```

4. 启动开发服务器：

```bash
pnpm dev
```

### 方法二：使用`astro`模版安装

>[!warning]
>该方式需访问Github仓库，确保网络畅通。

| 包管理器       | 命令                                        |
|----------------|---------------------------------------------|
| pnpm           | `pnpm create astro@latest --template passwordgloo/astro-theme-starread` |
| npm            | `npm create astro@latest -- --template passwordgloo/astro-theme-starread` |
| yarn           | `yarn create astro --template passwordgloo/astro-theme-starread` |

### 方法三：源码安装

>[!warning]
>该方式需访问Github仓库，确保网络畅通。

```bash
git clone https://github.com/passwordgloo/astro-theme-starread
cd astro-theme-starread
pnpm install
```

>[!note]
>安装完成后，运行开发服务器：
```bash
pnpm dev
```

### 方法四：作为依赖安装到现有 Astro 项目

您可以将主题作为依赖安装到现有的 Astro 项目中，并直接从 node_modules 使用其组件、布局和页面。

1. **安装主题包**：

```bash
# 使用 pnpm
pnpm add astro-theme-starread

# 使用 npm
npm install astro-theme-starread

# 使用 yarn
yarn add astro-theme-starread
```

2. **直接从 node_modules 导入并使用组件**：

```astro
---
// 直接从 node_modules 中的主题导入组件
import { NavBar, ArticleInfo, AuthorWidget, TagCloud } from 'astro-theme-starread';
---

<html>
  <head>
    <title>我的 Astro 博客</title>
    <!-- 如需使用主题样式 -->
    <link rel="stylesheet" href="node_modules/astro-theme-starread/src/styles/global.css" />
  </head>
  <body>
    <!-- 使用 node_modules 中的 NavBar 组件 -->
    <NavBar />
    
    <article>
      <!-- 使用带属性的 ArticleInfo 组件 -->
      <ArticleInfo 
        title="我的文章"
        date="2024-01-01"
        tags={['技术']}
      />
      <p>文章内容...</p>
    </article>
    
    <aside>
      <!-- 使用侧边栏组件 -->
      <AuthorWidget />
      <TagCloud tagCounts={{ 技术: 3 }} />
    </aside>
  </body>
</html>
```

3. **直接从 node_modules 使用版式**：

```astro
---
// 直接从 node_modules 中的主题导入版式
import { Article } from 'astro-theme-starread';

// 作为组件使用，并传入解析后的条目
const entry = {
  id: 'hello',
  lang: 'zh',
  layout: 'blog',
  permalink: 'hello',
  url: '/hello',
  title: '我的博客文章',
  cover: '/defaultCover.jpg',
  categories: ['技术'],
  tags: ['技术'],
  words: 0,
};
---

<Article item={entry}>
  <p>这是我博客文章的内容。</p>
</Article>
```

## 🗂️ 内容与版式

所有 Markdown 文件都放在 `src/content`，同属唯一的 `content` 集合。
**版式由 frontmatter 决定，与目录无关**：

```md
---
title: 快速开始
layout: blog              # blog | doc | post | page
permalink: xxe3df         # 永久链接，缺省时自动生成
translationKey: getting-started   # 跨语言互链键，缺省为去掉语言前缀的路径
---
```

| `layout` | 版式 | 左侧目录 |
| :-- | :-- | :-- |
| `blog` | 单篇文章 | 无 |
| `doc` | 文档合集 | 由文件结构自动生成 |
| `post` | 文章合集 | 由 frontmatter 的 `sidebar` 指定 |
| `page` | 空白页面 | 无，页面完全自定义 |

- 版式名称可改：在 `collections.layouts` 中把 `blog` 改成 `article`，文章里写 `layout: article` 即可。
- 所有文章都走永久链接：默认语言为 `/xxe3df`，英文为 `/en/3d84G3`。
- 文件名可用中文，`scripts/AutoUpdateFrontmatter.js` 会自动补齐缺失的 `layout`、`permalink` 与 `date`。

## 🧞 命令

| 命令                     | 描述                                           |
| :----------------------- | :--------------------------------------------- |
| `pnpm install`           | 安装依赖                                       |
| `pnpm dev`               | 启动本地开发服务器 `localhost:4321`            |
| `pnpm preview`           | 本地预览构建结果                               |
| `pnpm algolia`           | 推送数据到Algolia搜索                          |



## 🔍 搜索

### 本地搜索

默认使用本地搜索，适合本地端离线使用，无需用户配置。

### Algolia搜索

>[!important]
>生产环境中建议使用环境变量方式配置，避免敏感信息暴露在代码中。

1. 编辑`starread.config.ts` 选择Algolia搜索
```ts
export const themeConfig: starreadthemeconfig = {
  search: {
    // 搜索服务提供商: 'local', 'algolia'
      provider: 'algolia',
    }
}
```

2. 根目录创建并编辑 `.env`文件

>[!note]
>Algolia搜索需要您的Algolia应用ID、搜索密钥、索引名称和管理员API密钥。

>[!tip]
>如果您没有Algolia账号，需要先注册并创建一个应用。

```txt
PUBLIC_ALGOLIA_APP_ID=您的Algolia应用ID
PUBLIC_ALGOLIA_SEARCH_KEY=您的Algolia搜索密钥
PUBLIC_ALGOLIA_INDEX_NAME=您的索引名称
ALGOLIA_WRITE_API_KEY=您的写入API密钥（用于索引上传）
```

3. 推送索引到Algolia

运行`pnpm algolia` 推送本地索引到Algolia

## ⚙️ 自定义配置

您可以通过修改根目录下的 `starread.config.ts` 自定义站点信息、导航栏、侧边栏、小部件、搜索方式与版式名称。一种语言的全部文案集中在 `locales` 的同一个条目里。

```typescript
export const themeConfig: StarreadThemeConfig = {
  lang: 'zh',
  locales: {
    '/': {
      title: '我的博客',
      description: '基于 Astro 的现代化博客主题',
      navbar: [{ icon: 'Home', name: '首页', href: '/', indent: 0 }],
      footer: { text: '© 2025 我的博客' },
    },
    '/en/': {
      title: 'My Blog',
      navbar: [{ icon: 'Home', name: 'Home', href: '/en/', indent: 0 }],
    },
  },
  // 版式可改名，改完后在 frontmatter 里写 layout: article
  collections: {
    layouts: { blog: 'blog', doc: 'doc', post: 'post', page: 'page' },
  },
  search: { provider: 'local' },
};
```
## 🔧 Twikoo 评论

>[!tip]
>如需启用twikoo，请修改`src/components/Comment.astro`中的第13行`envId`为您的[twikoo环境地址](https://twikoo.js.org/backend.html)。

```js
<script>
  document.addEventListener('DOMContentLoaded', function() {
    if (window.twikoo) {
      window.twikoo.init({
        envId: 'https://example.com',// 你的环境地址
        el: '#tcomment',
        path: window.location.pathname
      });
    } else {
      console.error('Twikoo 加载失败，请检查 twikoo本地位置或者CDN地址');
    }
  });
</script>
```