---
title: 커스텀 설정
categories: [테마 소개]
cover: /cover/2171616932c20231.avif
date: 2026-06-30 12:58:33
layout: blog
permalink: configure
---

# 커스텀 설정

## 방법 1: 수동 편집

루트 디렉토리의 `starread.config.ts` 를 수정하여 사이트 정보, 탐색 메뉴, 사이드바, 위젯, 검색 방식, 레이아웃 이름을 커스터마이징할 수 있습니다. 한 언어의 모든 문구는 `locales` 의 같은 항목에 모여 있습니다.

```typescript
export const themeConfig: StarreadThemeConfig = {
  lang: 'zh',
  locales: {
    '/': {
      title: '내 블로그',
      description: 'Astro 기반의 현대적인 블로그 테마',
      navbar: [{ icon: 'Home', name: '홈', href: '/', indent: 0 }],
      footer: { text: '© 2025 내 블로그' },
      sidebar: { toc: '목차', docNav: '문서 목차' },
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
  // 레이아웃 이름을 변경하고 글에 layout: article 로 작성합니다
  collections: {
    layouts: { blog: 'blog', doc: 'doc', post: 'post', page: 'page' },
  },
};
```

## 방법 2: 글 frontmatter

레이아웃과 퍼머링크는 디렉토리가 아니라 글 앞부분의 frontmatter 에 작성합니다:

```md
---
title: 빠른 시작
layout: doc              # blog | doc | post | page
permalink: xxe3df        # 생략 시 자동 생성
translationKey: getting-started   # 언어 간 연결 키
---
```

| 필드 | 설명 |
| :-- | :-- |
| `layout` | `blog` 단일 글, `doc` 자동 생성 목차 컬렉션, `post` 사용자 지정 목차 컬렉션, `page` 빈 페이지 |
| `permalink` | 퍼머링크. 생략 시 6자리 짧은 코드가 생성되므로 파일 이름은 중국어여도 됩니다 |
| `translationKey` | 번역을 연결하는 키. 생략 시 언어 접두사를 제외한 경로이며, 언어 전환에 사용됩니다 |
| `sidebar` | `post` 레이아웃의 왼쪽 사이드바 |
| `order` | 목차 정렬 가중치 (작을수록 위) |
| `published` | `false` 이면 페이지를 생성하지 않고 검색에서도 제외합니다 |

> [!tip]
> 모든 글은 퍼머링크로 제공됩니다：기본 언어는 `/xxe3df`, 영어는 `/en/3d84G3`.
> 두 주소는 `translationKey` 로 연결되어 언어 전환 시 서로 이동합니다.

## 방법 3: GUI 편집

`pnpm dev` 명령어를 사용하고 탐색 모음에서 설정 버튼을 찾으세요

> [!warning]
>
> 이미지 등 정적 리소스와 관련된 파일은 public 디렉토리에 넣어주세요

매개변수를 조정한 후 설정 생성을 클릭하세요
