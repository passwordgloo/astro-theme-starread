---
title: 自定义配置
categories: [主题介绍]
cover: /cover/2171616932c20231.avif
date: 2026-06-30 12:58:33
layout: blog
permalink: configure
swiper: 2
---

# 自定义配置

## 方式一：手动编辑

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
      sidebar: { toc: '文章目录', docNav: '文档目录' },
    },
    '/en/': {
      title: 'My Blog',
      navbar: [{ icon: 'Home', name: 'Home', href: '/en/', indent: 0 }],
    },
  },
  sidebar: {
    home: { progress: true, authorWidget: true, tag: true, statistic: true },
    article: { authorWidget: true, tag: true, toc: true },
    collection: { authorWidget: true, toc: true },
  },
  search: { provider: 'local', pageSize: 10 },
  // 版式名称：改名后文章里写 layout: article
  collections: {
    layouts: { blog: 'blog', doc: 'doc', post: 'post', page: 'page' },
  },
};
```

## 方式二：文章 frontmatter

版式与永久链接都写在文章开头的 frontmatter 中，与文件所在目录无关：

```md
---
title: 快速开始
layout: doc              # blog | doc | post | page
permalink: xxe3df        # 永久链接，缺省时自动生成
translationKey: getting-started   # 跨语言互链键
---
```

| 字段 | 说明 |
| :-- | :-- |
| `layout` | 版式：`blog` 单篇文章、`doc` 自动目录合集、`post` 自定义目录合集、`page` 空白页面 |
| `permalink` | 永久链接，缺省由构建脚本生成 6 位短码，因此文件名可以使用中文 |
| `translationKey` | 跨语言互链键，缺省为去掉语言前缀的路径；语言切换据此跳转到对应译文 |
| `sidebar` | `post` 版式的左侧目录 |
| `order` | 目录排序权重，数字越小越靠前 |
| `published` | 设为 `false` 时不生成页面，也不进入搜索索引 |

> [!tip]
> 所有文章都走永久链接：默认语言为 `/xxe3df`，英文为 `/en/3d84G3`，
> 两者通过 `translationKey` 关联，语言切换器会在它们之间互相跳转。

## 方式三：GUI编辑

使用 `pnpm dev`命令，在导航栏找到配置按钮

> [!warning]
>
> 涉及到图片等静态资源，请将相关文件放到public目录

调整完参数后，点击生成配置即可
