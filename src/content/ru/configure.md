---
title: Пользовательская конфигурация
categories: [Введение в тему]
cover: /cover/2171616932c20231.avif
date: 2026-06-30 12:58:33
layout: blog
permalink: configure
---

# Пользовательская конфигурация

## Способ 1: Ручное редактирование

Измените `starread.config.ts` в корневом каталоге, чтобы настроить информацию о сайте, навигацию, боковые панели, виджеты, поиск и имена макетов. Все тексты одного языка собраны в одной записи `locales`.

```typescript
export const themeConfig: StarreadThemeConfig = {
  lang: 'zh',
  locales: {
    '/': {
      title: 'Мой блог',
      description: 'Современная тема блога на Astro',
      navbar: [{ icon: 'Home', name: 'Главная', href: '/', indent: 0 }],
      footer: { text: '© 2025 Мой блог' },
      sidebar: { toc: 'Содержание', docNav: 'Содержание документации' },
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
  // Здесь можно переименовать макет, затем писать layout: article
  collections: {
    layouts: { blog: 'blog', doc: 'doc', post: 'post', page: 'page' },
  },
};
```

## Способ 2: Frontmatter статьи

Макет и постоянная ссылка задаются во frontmatter, а не каталогом:

```md
---
title: Быстрый старт
layout: doc              # blog | doc | post | page
permalink: xxe3df        # генерируется автоматически, если не указано
translationKey: getting-started   # ключ связи переводов
---
```

| Поле | Описание |
| :-- | :-- |
| `layout` | `blog` — отдельная статья, `doc` — коллекция с автосодержанием, `post` — коллекция со своим содержанием, `page` — пустая страница |
| `permalink` | Постоянная ссылка; если не указана, создаётся короткий код из 6 символов, поэтому имена файлов могут быть на китайском |
| `translationKey` | Ключ, связывающий переводы; по умолчанию путь без языка, используется переключателем языка |
| `sidebar` | Левая панель макета `post` |
| `order` | Вес сортировки содержания, меньше — выше |
| `published` | При `false` страница не создаётся и запись не попадает в поиск |

> [!tip]
> Все статьи доступны по постоянной ссылке: `/xxe3df` для основного языка и `/en/3d84G3` для английского.
> Они связаны через `translationKey`, поэтому переключатель языка переходит между ними.

## Способ 3: GUI-редактирование

Используйте команду `pnpm dev` и найдите кнопку конфигурации в навигационной панели

> [!warning]
>
> Что касается статических ресурсов, таких как изображения, пожалуйста, поместите соответствующие файлы в каталог public

После настройки параметров нажмите «Создать конфигурацию»
