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
  🏴󠁧󠁢󠁥󠁮󠁧󠁿 English Document | 
  🇨🇳 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/READMECN.md">中文文档</a> | 
  🇯🇵 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/READMEJA.md">日本語ドキュメント</a> | 
  🇰🇷 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/READMEKO.md">한국어 문서</a> | 
  🇷🇺 <a href="https://github.com/passwordgloo/astro-theme-starread/blob/master/READMERU.md">Русская документация</a>
</div>



# Star Read - Astro Blog Theme

>A brilliant yet clean and sophisticated Astro theme with star-like quality

## 🚀 Features

- 🎨 modern UI design
- 🔍 automatically creates local indexes, supporting both local offline search and Algolia network search
- 📱 responsive design, compatible with mobile phones and PCS
- 🌙 dark/light themes switch automatically
- 🏷️ tag and category support
- 📊 article statistics and author information display
- 🗂️ one content collection: the `layout` field in frontmatter decides blog / doc / post / page
- 🔗 permalink-based URLs with `translationKey`, so the language switcher maps `/en/3d84G3` back to `/xxe3df`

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

### Method 1: Initialize via CLI Tool

| Package Manager | Recommended Command                          |
|----------------|-------------------------------------------|
| pnpm / pnpx    | `pnpm dlx astro-theme-starread init` or `pnpx astro-theme-starread init` |
| npm (npx)      | `npx astro-theme-starread init`           |
| Yarn           | `yarn dlx astro-theme-starread init` (Requires Yarn v2+) |

>[!note]
>We provide a `create` command to facilitate creating a theme in a specified folder

1. Create Project: Depending on your package manager, choose one of the following commands:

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

2. Enter Project Directory:

```bash
cd my-blog
```

3. Install Dependencies:

```bash
pnpm install
```

4. Start Development Server:

```bash
pnpm dev
```

### Method 2: Install using `astro` template

>[!warning]
>This method requires accessing the GitHub repository, ensure network connectivity.

| Package Manager | Command                                        |
|----------------|---------------------------------------------|
| pnpm           | `pnpm create astro@latest --template passwordgloo/astro-theme-starread` |
| npm            | `npm create astro@latest -- --template passwordgloo/astro-theme-starread` |
| yarn           | `yarn create astro --template passwordgloo/astro-theme-starread` |

### Method 3: Install from Source

>[!warning]
>This method requires accessing the GitHub repository, ensure network connectivity.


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

### Method 4: As a dependency in existing Astro project

You can install the theme as a dependency in your existing Astro project and use its components, layouts, and pages directly from node_modules. This is the recommended way to use the theme in Astro 5 projects.

1. **Install the theme package**:

```bash
# Using pnpm
pnpm add astro-theme-starread

# Using npm
npm install astro-theme-starread

# Using yarn
yarn add astro-theme-starread
```

**Direct access to theme components and layouts in node_modules:**

After installation, import everything from the package root. All components, layouts and widgets are exported from the single entry `src/index.ts`, while each file can also be imported by path when you only need one of them.

2. **Import and use components directly from node_modules**:

```astro
---
// Import components directly from the theme in node_modules
import { NavBar, ArticleInfo, AuthorWidget, TagCloud } from 'astro-theme-starread';
---

<html>
  <head>
    <title>My Astro Blog</title>
    <!-- Import theme styles if needed -->
    <link rel="stylesheet" href="node_modules/astro-theme-starread/src/styles/global.css" />
  </head>
  <body>
    <!-- Use the NavBar component from node_modules -->
    <NavBar />
    <article>
      <!-- Use the ArticleInfo component with props -->
      <ArticleInfo 
        title="My Article"
        date="2024-01-01"
        tags={['tech']}
      />
      <p>Article content here...</p>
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

// Use it as a component, and pass the normalized entry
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

All markdown files live in `src/content` and belong to the single `content` collection.
The **layout is chosen by frontmatter**, not by the folder:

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
- Every article is served from its permalink: `/xxe3df` for the default language, `/en/3d84G3` for English.
- File names may be Chinese; `scripts/AutoUpdateFrontmatter.js` fills `layout`, `permalink` and `date` when they are missing.

## 🧞 Commands

| Command                 | Description                                       |
| :----------------------- | :--------------------------------------------- |
| `pnpm install`           | Install dependencies                           |
| `pnpm dev`               | Start local development server `localhost:4321` |
| `pnpm preview`           | Preview build results locally                   |
| `pnpm algolia`           | Push data to Algolia search                      |

## 🔍 Search

### Local Search

Local search is used by default. The index is generated automatically during `pnpm dev` and `pnpm build`.

### Algolia Search

>[!important]
>It is recommended to use environment variables for configuration in production to avoid exposing sensitive information in code.

1. Edit `starread.config.ts` to select Algolia search
```ts
export const themeConfig: starreadthemeconfig = {
  search: {
    // Search provider: 'local', 'algolia'
      provider: 'algolia',
    }
}
```

2. Create and edit `.env` file in root directory

>[!note]
>Algolia search requires your Algolia Application ID, Search Key, Index Name, and Admin API Key.

>[!tip]
>If you don't have an Algolia account, you need to register and create an application first.

```txt
PUBLIC_ALGOLIA_APP_ID=Your Algolia Application ID
PUBLIC_ALGOLIA_SEARCH_KEY=Your Algolia Search Key
PUBLIC_ALGOLIA_INDEX_NAME=Your Index Name
ALGOLIA_WRITE_API_KEY=Your Write API Key (for index upload)
```

3. Push Index to Algolia

By default, local search is used, which is suitable for offline use on the local end and does not require user configuration.

## ⚙️ Custom Configuration

You can customize the theme by modifying `starread.config.ts` in the root directory: site information, navigation, sidebars, widgets, search provider and layout names. All text of one language lives in its own entry of `locales`.

```typescript
export const themeConfig: StarreadThemeConfig = {
  lang: 'zh',
  locales: {
    '/': {
      title: 'My Blog',
      description: 'Modern blog theme based on Astro',
      navbar: [{ icon: 'Home', name: 'Home', href: '/', indent: 0 }],
      footer: { text: '© 2025 My Blog' },
    },
    '/en/': {
      title: 'My Blog',
      navbar: [{ icon: 'Home', name: 'Home', href: '/en/', indent: 0 }],
    },
  },
  // Rename layouts here, then write `layout: article` in frontmatter
  collections: {
    layouts: { blog: 'blog', doc: 'doc', post: 'post', page: 'page' },
  },
  search: { provider: 'local' },
};
```

## 🔧 Twikoo Comment Configuration

To enable Twikoo comment system, please modify the `envId` value on line 13 of `src/components/Comment.astro` file to your [Twikoo environment address](https://twikoo.js.org/backend.html).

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
      console.error('Twikoo failed to load, please check the local Twikoo location or CDN address');
    }
  });
</script>
```