---
title: Theme Installation Guide
categories: [Theme Introduction]
description: Star Read is an excellent, concise and elegant Astro blog theme that provides multiple installation methods, has a clear project structure, and features modern UI, search support, responsive design, theme switching, etc. It also provides detailed configuration for search, theme customization and comment systems.
cover: /cover/2c614caca4dd46a2.avif
date: 2026-06-30 12:58:33
layout: blog
permalink: install
---

<div align="center">
  <img src="/logo.png" alt="starread" border="0">
  🏴󠁧󠁢󠁥󠁮󠁧󠁿 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/README.md">English Document</a> | 
  🇨🇳 Chinese Document | 
  🇯🇵 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/READMEJA.md">日本語ドキュメント</a> | 
  🇰🇷 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/READMEKO.md">한국어 문서</a> | 
  🇷🇺 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/READMERU.md">Русская документация</a>
</div>

# Star Read - Astro Blog Theme

>An Astro theme that is as bright as starlight, yet concise and premium

## 🚀 Features

- 🎨 Modern UI design
- 🔍 Automatically creates local index, supports local offline search and Algolia online search
- 📱 Responsive design, adapts to mobile phones and PCs
- 🌙 Automatic dark/light theme switching
- 🏷️ Tag and category support
- 📊 Article statistics and author information display
- 🗂️ One content collection: the `layout` field decides blog / doc / post / page
- 🔗 Permalink URLs with `translationKey`, so language switching maps `/en/3d84G3` back to `/xxe3df`

## 📂 Project Structure

```text
/
├── src/
│   ├── components/     # Components
│   ├── content/        # Markdown content
│   ├── layouts/        # Layouts (blog / doc / post / page)
│   ├── lib/            # i18n, content & permalink helpers
│   ├── pages/          # Routes
│   ├── search/         # Search providers (local / Algolia)
│   ├── styles/         # Styles
│   ├── types/          # Type declarations
│   └── index.ts        # Single public entry
├── scripts/            # Build scripts (search index, frontmatter)
├── public/             # Static assets
└── dist/               # Build output
```

## 📦 Installation

### Method 1: Initialize via CLI tool

| Package Manager | Recommended Command |
|----------------|-------------------------------------------|
| pnpm / pnpx    | `pnpm dlx astro-theme-starread init` or `pnpx astro-theme-starread init` |
| npm (npx)      | `npx astro-theme-starread init`           |
| Yarn           | `yarn dlx astro-theme-starread init` (requires Yarn v2+) |

>[!note]
>We provide the `create` command for users to create the theme in a specified folder

1. Create a project: Choose one of the following commands based on your package manager:

```bash
# Using pnpm
pnpm create astro-theme-starread my-blog

# Using npm
npx create-astro-theme-starread my-blog

# Using yarn
yarn create astro-theme-starread my-blog

# Using cnpm
cnpm init astro-theme-starread my-blog
```

2. Enter the project directory:

```bash
cd my-blog
```

3. Install dependencies:

```bash
pnpm install
```

4. Start the development server:

```bash
pnpm dev
```

### Method 2: Install using `astro` template

>[!warning]
>This method requires access to the Github repository, ensure network connectivity.

| Package Manager | Command |
|----------------|---------------------------------------------|
| pnpm           | `pnpm create astro@latest --template passwordgloo/astro-theme-starread` |
| npm            | `npm create astro@latest -- --template passwordgloo/astro-theme-starread` |
| yarn           | `yarn create astro --template passwordgloo/astro-theme-starread` |

### Method 3: Source code installation

>[!warning]
>This method requires access to the Github repository, ensure network connectivity.

```bash
git clone https://github.com/passwordgloo/astro-theme-starread
cd astro-theme-starread
pnpm install
```

>[!note]
>After installation, run the development server:
```bash
pnpm dev
```

### Method 4: Install as a dependency into an existing Astro project

You can install the theme as a dependency into an existing Astro project and use its components, layouts and pages directly from node_modules.

1. **Install the theme package**:

```bash
# Using pnpm
pnpm add astro-theme-starread

# Using npm
npm install astro-theme-starread

# Using yarn
yarn add astro-theme-starread
```

2. **Import and use components directly from node_modules**:

```astro
---
// Import components directly from the theme in node_modules
import { NavBar, ArticleInfo, AuthorWidget, TagCloud } from 'astro-theme-starread';
---

<html>
  <head>
    <title>My Astro Blog</title>
    <!-- If you need to use theme styles -->
    <link rel="stylesheet" href="node_modules/astro-theme-starread/src/styles/global.css" />
  </head>
  <body>
    <!-- Use the NavBar component from node_modules -->
    <NavBar />
    
    <article>
      <!-- Use the ArticleInfo component with properties -->
      <ArticleInfo 
        title="My Article"
        date="2024-01-01"
        tags={['tech']}
      />
      <p>Article content...</p>
    </article>
    
    <aside>
      <!-- Use sidebar components -->
      <AuthorWidget />
      <TagCloud tagCounts={{ tech: 3 }} />
    </aside>
  </body>
</html>
```

3. **Use layouts directly from node_modules**:

```astro
---
// Import the layout from the theme in node_modules
import { Article } from 'astro-theme-starread';

// Use it as a component with a normalized entry
const entry = {
  id: 'hello',
  lang: 'zh',
  layout: 'blog',
  permalink: 'hello',
  url: '/hello',
  title: 'My Blog Post',
  cover: '/defaultCover.jpg',
  categories: ['Tech'],
  tags: ['tech'],
  words: 0,
};
---

<Article item={entry}>
  <p>This is the content of my blog post.</p>
</Article>
```

## 🗂️ Content & Layouts

All markdown files live in `src/content` and belong to the single `content` collection. **The layout is chosen by frontmatter**:

```md
---
title: Quick Start
layout: blog              # blog | doc | post | page
permalink: xxe3df         # URL segment, generated automatically when omitted
translationKey: getting-started   # links translations, defaults to the path without language
---
```

| `layout` | Layout | Left sidebar |
| :-- | :-- | :-- |
| `blog` | single article | none |
| `doc` | documentation collection | generated from the folder tree |
| `post` | article collection | defined by `sidebar` in frontmatter |
| `page` | blank page | none, fully custom |

- Layout names are configurable: rename `blog` to `article` in `collections.layouts` and write `layout: article`.
- Every article is served from its permalink: `/xxe3df` for the default language, `/en/3d84G3` for English; file names may be Chinese.

## 🧞 Commands

| Command | Description |
| :----------------------- | :--------------------------------------------- |
| `pnpm install`           | Install dependencies |
| `pnpm dev`               | Start local development server `localhost:4321` |
| `pnpm preview`           | Preview build results locally |
| `pnpm algolia`           | Push data to Algolia search |

## 🔍 Search

Go to [Search](/search)

## ⚙️ Custom Configuration

Go to [Custom Configuration](/configure)


## 🔧 Twikoo Comments

>[!tip]
>If you need to enable twikoo, please modify the `envId` in `src/components/Comment.astro` to your [twikoo environment address](https://twikoo.js.org/backend.html).

```js
<script>
  document.addEventListener('DOMContentLoaded', function() {
    if (window.twikoo) {
      window.twikoo.init({
        envId: 'https://example.com',// Your environment address
        el: '#tcomment',
        path: window.location.pathname
      });
    } else {
      console.error('Twikoo failed to load, please check the twikoo local location or CDN address');
    }
  });
</script>
```
