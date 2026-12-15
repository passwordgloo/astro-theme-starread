---
title: 配置说明
description: 主题配置的分段结构与常用字段
date: 2025-12-02 10:00:00
tags:
  - 配置
categories:
  - 帮助文档
cover: /cover/20e6c8ef356dd961.avif
layout: doc
permalink: configuration
---

## 配置结构

`starread.config.ts` 分为两段：

- **全局设置**：语言、Logo、Hero、侧边栏、小部件、Markdown、搜索、内容集合
- **locales**：按语言聚合站点信息、导航栏、文案与小部件文本

## 搜索配置

```ts
search: {
  provider: 'local', // local | algolia
  pageSize: 10,
}
```

`local` 使用构建期生成的本地分片索引，按语言懒加载；
选择 `algolia` 时才会加载 Algolia 客户端与远端索引。

## 内容集合配置

```ts
collections: {
  doc: { dir: 'doc', link: '/doc' },
  post: { dir: 'post', link: '/post' },
}
```

修改 `dir` 可更换内容目录，修改 `link` 可更换路由前缀。
