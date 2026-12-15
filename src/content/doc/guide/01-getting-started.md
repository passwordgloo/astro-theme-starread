---
title: 快速开始
description: doc 集合版式示例：左侧目录由文件结构自动生成
date: 2025-12-01 10:00:00
tags:
  - 文档
categories:
  - 主题说明
cover: /cover/2f0bcf8fe63c00af.avif
layout: doc
permalink: getting-started
---

## 什么是 doc 版式

在 frontmatter 里写 `layout: doc`，文章就会使用文档版式。与单篇文章不同，
它的**左侧目录由文件结构自动生成**，并把当前页面的位置高亮出来。

## 目录排序规则

目录节点的排序遵循两条规则：

1. 以阿拉伯数字开头的条目按数值升序排列
2. 其余条目按英文名称首字母排序

因此 `01-getting-started.md` 会排在 `02-configuration.md` 之前，
而目录名 `guide`、`reference` 会按字母顺序排列。

## 文件放在哪里

```text
src/content/doc/guide/01-getting-started.md
src/content/doc/guide/02-configuration.md
```

版式由 frontmatter 决定，与目录无关，目录只用于组织文件与生成目录树。
访问地址则取自 `permalink`，例如本篇是 `/getting-started`。
多语言内容放在语言目录下，例如 `src/content/en/doc/guide/...`，
语言切换会按 `translationKey` 找到对应的永久链接。

> [!tip] 提示
> 目录标题取文章 frontmatter 的 `title`，不需要额外维护一份侧边栏配置。
