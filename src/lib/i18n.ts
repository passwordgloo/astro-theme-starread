/**
 * 多语言（i18n）工具
 *
 * 所有语言相关的读取都集中在这里，组件只依赖 `getLangFromUrl` 与 `useTranslations`。
 * 语言配置来自 `starread.config.ts` 的 `locales`（站点信息 + 主题文案已合并）。
 */
import { themeConfig } from '../../starread.config';
import type {
  LocaleConfig,
  NavItem,
  SearchTexts,
  SidebarLabels,
  WidgetTexts,
} from '../../scripts/type/config';

const defaultLang = themeConfig.lang || 'zh';

/** 语言路径键，如 '/'、'/en/' */
const localeKeys = Object.keys(themeConfig.locales || {});

/** 去掉首尾斜杠后的语言代码列表，如 ['zh', 'en', ...] */
const supportedLangs = localeKeys
  .map((key) => (key === '/' ? defaultLang : key.replace(/^\/|\/$/g, '')))
  .filter(Boolean);

/** 默认语言代码 */
export const DEFAULT_LANG = defaultLang;

/** 支持的语言代码列表 */
export const SUPPORTED_LANGS = supportedLangs;

/** 是否启用多语言（关闭后不渲染语言切换入口） */
export const MULTI_LANG_ENABLED = themeConfig.multiLanguage?.enabled !== false;

/** 从 URL 路径解析语言代码，未命中时返回默认语言 */
export function getLangFromUrl(url: string): string {
  const path = url.replace(/^\/|\/$/g, '');
  const firstSegment = path.split('/')[0];

  return supportedLangs.includes(firstSegment) ? firstSegment : defaultLang;
}

/** 去掉路径中的语言前缀 */
export function getPathWithoutLang(url: string): string {
  const path = url.replace(/^\/|\/$/g, '');
  const segments = path.split('/');

  if (supportedLangs.includes(segments[0])) {
    return '/' + segments.slice(1).join('/');
  }

  return '/' + path;
}

/** 生成目标语言的同路径链接 */
export function switchLangPath(url: string, targetLang: string): string {
  if (targetLang === defaultLang) {
    return getPathWithoutLang(url);
  }

  const basePath = getPathWithoutLang(url);
  return `/${targetLang}${basePath}`;
}

/** 语言代码 → 语言路径键 */
export function getLocaleKey(lang: string): string {
  return lang === defaultLang ? '/' : `/${lang}/`;
}

/** 获取某个语言的完整语言配置 */
export function getLocale(lang: string): LocaleConfig {
  const localeKey = getLocaleKey(lang);
  return themeConfig.locales?.[localeKey] || {};
}

/** 语言选择器数据（关闭多语言时返回空数组，调用方据此隐藏入口） */
export function getAvailableLanguages() {
  if (!MULTI_LANG_ENABLED) return [];

  return localeKeys.map((key) => {
    const lang = key === '/' ? defaultLang : key.replace(/^\/|\/$/g, '');
    const locale = themeConfig.locales?.[key] || {};
    return {
      code: lang,
      name: locale.selectLanguageName || locale.title || lang,
      flag: locale.flag || '',
      path: key,
    };
  });
}

/**
 * 按语言组装组件可直接使用的文案对象
 *
 * 返回值结构保持稳定，组件统一通过 `t.xxx` 读取，缺失项回退默认语言再回退内置文案。
 */
export function useTranslations(lang: string) {
  const locale = getLocale(lang);
  const fallback = themeConfig.locales?.['/'] || {};

  const pickLocale = <K extends keyof LocaleConfig>(key: K) =>
    (locale[key] ?? fallback[key]) as LocaleConfig[K];

  const widget: WidgetTexts = {
    ...(fallback.widget || {}),
    ...(pickLocale('widget') || {}),
  };
  const sidebar: SidebarLabels = {
    ...(fallback.sidebar || {}),
    ...(pickLocale('sidebar') || {}),
  };
  const search: SearchTexts = {
    ...(fallback.search || {}),
    ...(pickLocale('search') || {}),
    shortcuts: {
      ...(fallback.search?.shortcuts || {}),
      ...(pickLocale('search')?.shortcuts || {}),
    },
  };

  return {
    site: {
      title: pickLocale('title') || '星阅主题',
      description: pickLocale('description') || '',
      footer: {
        text: pickLocale('footer')?.text || '© 2025 StarRead',
      },
    },
    widget: {
      author: {
        name: widget.author?.name || 'StarRead',
        description: widget.author?.description || '',
      },
      ad: {
        title: widget.ad?.title || '',
        description: widget.ad?.description || '',
        buttonText: widget.ad?.buttonText || '',
      },
      categories:
        widget.categories ||
        themeConfig.widget.categories.map((c) => ({ ...c, title: c.name })),
      carousel: {
        title: widget.carousel?.title || '',
      },
      banner: {
        title: widget.banner?.title || '',
        tags: widget.banner?.tags || [],
      },
    },
    navbar: (pickLocale('navbar') || themeConfig.navbar) as NavItem[],
    sidebar: {
      progress: sidebar.progress || '字数统计',
      author: sidebar.author || '作者',
      ad: sidebar.ad || '广告',
      tagcloud: sidebar.tagcloud || '标签云',
      statistic: sidebar.statistic || '站点统计',
      toc: sidebar.toc || '文章目录',
      docNav: sidebar.docNav || '文档目录',
    },
    search: {
      placeholder: search.placeholder || '搜索文档 (⌘K)',
      noResults: search.noResults || '没有找到与 "{query}" 相关的内容，请尝试其他关键词',
      loading: search.loading || '正在搜索...',
      initialTip: search.initialTip || '支持使用键盘进行导航，Windows用户请用Ctrl 替换 ⌘',
      clear: search.clear || '清除搜索',
      viewDetails: search.viewDetails || '查看详情',
      results: search.results || '个结果',
      localProvider: search.localProvider || '本地离线搜索',
      algoliaProvider: search.algoliaProvider || 'Algolia 在线搜索',
      shortcuts: {
        open: search.shortcuts?.open || '打开搜索',
        browse: search.shortcuts?.browse || '浏览',
        select: search.shortcuts?.select || '选择',
        close: search.shortcuts?.close || '关闭',
      },
    },
    selectLanguageName: pickLocale('selectLanguageName') || '简体中文',
    randomArticle: pickLocale('randomArticle') || '随机文章',
    flag: pickLocale('flag') || '',
    localeKey: getLocaleKey(lang),
  };
}

/** `useTranslations` 的返回值类型，供组件做类型标注 */
export type Translations = ReturnType<typeof useTranslations>;
