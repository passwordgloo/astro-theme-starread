---
title: カスタム設定
categories: [テーマ紹介]
cover: /cover/2171616932c20231.avif
date: 2026-06-30 12:58:33
layout: blog
permalink: configure
---

# カスタム設定

## 方法1：手動編集

ルートディレクトリの `starread.config.ts` を変更すると、サイト情報・ナビゲーション・サイドバー・ウィジェット・検索方法・レイアウト名をカスタマイズできます。1 つの言語の文言は `locales` の同じエントリにまとまっています。

```typescript
export const themeConfig: StarreadThemeConfig = {
  lang: 'zh',
  locales: {
    '/': {
      title: '私のブログ',
      description: 'Astro ベースのモダンなブログテーマ',
      navbar: [{ icon: 'Home', name: 'ホーム', href: '/', indent: 0 }],
      footer: { text: '© 2025 私のブログ' },
      sidebar: { toc: '目次', docNav: 'ドキュメント目次' },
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
  // ここでレイアウト名を変更し、記事に layout: article と書きます
  collections: {
    layouts: { blog: 'blog', doc: 'doc', post: 'post', page: 'page' },
  },
};
```

## 方法2：記事の frontmatter

レイアウトとパーマリンクは記事冒頭の frontmatter で指定し、ディレクトリには依存しません：

```md
---
title: クイックスタート
layout: doc              # blog | doc | post | page
permalink: xxe3df        # 省略時は自動生成
translationKey: getting-started   # 言語間のリンクキー
---
```

| フィールド | 説明 |
| :-- | :-- |
| `layout` | `blog` 単一記事、`doc` 自動生成の目次付きコレクション、`post` 独自目次のコレクション、`page` 空白ページ |
| `permalink` | パーマリンク。省略時は 6 桁の短いコードを生成するため、ファイル名は中国語でも構いません |
| `translationKey` | 翻訳同士を結ぶキー。省略時は言語接頭辞を除いたパス。言語切り替えはこれを使って移動します |
| `sidebar` | `post` レイアウトの左サイドバー |
| `order` | 目次の並び順（小さいほど上） |
| `published` | `false` の場合はページを生成せず、検索にも含めません |

> [!tip]
> すべての記事はパーマリンクで配信されます：既定言語は `/xxe3df`、英語は `/en/3d84G3`。
> 両者は `translationKey` で関連付けられ、言語切り替えで相互に移動できます。

## 方法3：GUI編集

`pnpm dev` コマンドを使用し、ナビゲーションバーで設定ボタンを見つけてください

> [!warning]
>
> 画像などの静的リソースについては、関連ファイルをpublicディレクトリに配置してください

パラメータを調整した後、設定生成をクリックしてください
