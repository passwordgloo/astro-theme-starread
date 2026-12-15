/**
 * Starread 主题客户端 API
 *
 * 参考 Plume 的 `client` 入口：把「浏览器里才需要用到」的能力集中导出，
 * 组件脚本、自定义页面和用户自己的 client 模块都从这里引入，
 * 不必关心内部文件的具体路径。
 *
 * 用法：
 * ```ts
 * import { openRandomArticle, useTranslations, defineClientConfig } from 'astro-theme-starread/client';
 * ```
 */
import type { StarreadThemeConfig } from '../scripts/type/config';

export interface ClientConfig {
  /** 应用启动时执行（可用于注册全局监听、埋点等） */
  enhanceApp?: (context: { config: StarreadThemeConfig }) => void | Promise<void>;
  layouts?: Record<string, unknown>;
  components?: Record<string, unknown>;
  widgets?: Record<string, unknown>;
}

/** 定义客户端配置，仅提供类型提示 */
export function defineClientConfig(config: ClientConfig): ClientConfig {
  return config;
}

// —— 语言与文案 ——
export {
  getLangFromUrl,
  getPathWithoutLang,
  switchLangPath,
  getLocaleKey,
  getLocale,
  getAvailableLanguages,
  useTranslations,
  DEFAULT_LANG,
  SUPPORTED_LANGS,
} from './lib/i18n';

// —— 格式化 ——
export { formatDate, countWords, getCoverImage } from './lib/format';

// —— 搜索索引（清单/分片，不含检索引擎本体）——
export { loadSearchManifest, loadLangShard } from './search/manifest';

// —— 随机文章 ——
export { openRandomArticle } from './search/random';

export default {
  enhanceApp: undefined,
  layouts: {},
  components: {},
  widgets: {},
};
