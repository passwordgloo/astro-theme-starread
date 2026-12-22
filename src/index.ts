/**
 * Starread 主题统一出口
 *
 * 组件、版式、小部件与基础库全部从这里导出。
 * 原先散落在 `components/`、`layouts/`、`widgets/`、`lib/` 下的
 * 四个 `index.ts` 已合并到本文件，避免多处入口且缺少类型声明。
 *
 * 主题内部源码建议直接引用具体模块（如 `@theme/lib/i18n`），
 * 避免经由统一出口形成循环依赖；统一出口主要面向使用方。
 */

/* ==================== 基础库 ==================== */
export * from './lib/i18n';
export * from './lib/format';
export * from './lib/navbar';
export * from './lib/sun';
export * from './lib/collection';
export * from './lib/content';

/* ==================== 组件 ==================== */
export { default as ArticleInfo } from './components/ArticleInfo.astro';
export { default as ArticleNav } from './components/ArticleNav.astro';
export { default as ArticleSection } from './components/ArticleSection.astro';
export { default as ArticleTOC } from './components/ArticleTOC.astro';
export { default as Banner } from './components/Banner.astro';
export { default as Carousel } from './components/Carousel.astro';
export { default as Comment } from './components/Comment.astro';
export { default as HeroSection } from './components/HeroSection.astro';
export { default as LatestArticle } from './components/LatestArticle.astro';
export { default as NavBar } from './components/NavBar.astro';
export { default as PostCard } from './components/PostCard.astro';
export { default as Search } from './components/Search.astro';
export { default as SidebarNav } from './components/SidebarNav.astro';
export { default as Taxonomy } from './components/Taxonomy.astro';

/* ==================== 版式 ==================== */
export { default as Base } from './layouts/Base.astro';
export { default as Article } from './layouts/Article.astro';
export { default as Category } from './layouts/Category.astro';
export { default as Home } from './layouts/Home.astro';
export { default as Tag } from './layouts/Tag.astro';
export { default as ConfigLayout } from './layouts/ConfigLayout.astro';
export { default as Collection } from './layouts/Collection.astro';
export { default as Doc } from './layouts/Doc.astro';
export { default as Post } from './layouts/Post.astro';
export { default as Page } from './layouts/Page.astro';

/* ==================== 小部件 ==================== */
export { default as AdWidget } from './widgets/AdWidget.astro';
export { default as AuthorWidget } from './widgets/AuthorWidget.astro';
export { default as Progress } from './widgets/Progress.astro';
export { default as Statistic } from './widgets/Statistic.astro';
export { default as TagCloud } from './widgets/TagCloud.astro';
