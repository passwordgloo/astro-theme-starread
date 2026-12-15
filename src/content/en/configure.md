---
title: Custom Configuration
categories: [Theme Introduction]
cover: /cover/2171616932c20231.avif
date: 2026-06-30 12:58:33
layout: blog
permalink: custom-config
---

# Custom Configuration

## Method 1: Manual Editing

Modify `starread.config.ts` in the root directory to customize site information, navigation, sidebars, widgets, search provider and layout names. All texts of one language live in the same entry of `locales`.

```typescript
export const themeConfig: StarreadThemeConfig = {
  lang: 'zh',
  locales: {
    '/': {
      title: 'My Blog',
      description: 'Modern blog theme based on Astro',
      navbar: [{ icon: 'Home', name: 'Home', href: '/', indent: 0 }],
      footer: { text: '© 2025 My Blog' },
      sidebar: { toc: 'Table of Contents', docNav: 'Documentation' },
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
  // Rename layouts here, then write `layout: article` in frontmatter
  collections: {
    layouts: { blog: 'blog', doc: 'doc', post: 'post', page: 'page' },
  },
};
```

## Method 2: Article frontmatter

Both the layout and the permanent link are declared in the frontmatter, never by the folder:

```md
---
title: Quick Start
layout: doc              # blog | doc | post | page
permalink: xxe3df        # generated automatically when omitted
translationKey: getting-started   # links translations together
---
```

| Field | Description |
| :-- | :-- |
| `layout` | `blog` single article, `doc` collection with a generated tree, `post` collection with a custom tree, `page` blank page |
| `permalink` | URL segment; a random 6-character code is generated when omitted, so file names may be Chinese |
| `translationKey` | Shared key between translations; defaults to the path without the language prefix and drives the language switcher |
| `sidebar` | Left sidebar of the `post` layout |
| `order` | Sidebar sort weight, smaller comes first |
| `published` | When `false` no page is generated and the entry is skipped by search |

> [!tip]
> Every article is served from its permalink: `/xxe3df` for the default language and `/en/3d84G3` for English.
> They are linked by `translationKey`, so the language switcher jumps between them.

## Method 3: GUI Editing

Use the `pnpm dev` command and find the configuration button in the navigation bar

> [!warning]
>
> For static resources such as images, please place the relevant files in the public directory

After adjusting the parameters, click Generate Configuration
