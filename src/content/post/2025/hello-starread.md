---
title: post 集合版式示例
description: post 版式与 doc 相同，左侧目录由 frontmatter 指定
date: 2025-12-03 09:30:00
tags:
  - 文档
categories:
  - 主题说明
cover: /cover/2c614caca4dd46a2.avif
sidebar:
  - text: 本篇概览
    link: '#本篇概览'
  - text: 相关文档
    items:
      - text: 快速开始
        link: /getting-started
      - text: 配置说明
        link: /configuration
layout: post
permalink: hello-starread
---

## 本篇概览

在 frontmatter 里写 `layout: post`，文章就会使用合集版式（左中右三栏），
区别只在于**左侧目录由文章 frontmatter 的 `sidebar` 字段指定**，
适合为单篇文章定制一组引导链接。

## 如何配置

```yaml
sidebar:
  - text: 本篇概览
    link: '#本篇概览'
  - text: 相关文档
    items:
      - text: 快速开始
        link: /getting-started
```

- `text` 为显示名称
- `link` 可选，省略时作为分组标题
- `items` 可选，用于嵌套子节点

> [!note] 说明
> 数字开头的条目同样按数值升序排在最前，其余按英文首字母排序。
