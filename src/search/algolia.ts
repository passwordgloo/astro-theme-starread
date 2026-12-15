/**
 * Algolia 搜索提供方
 *
 * 与本地搜索完全解耦：只有显式选择 `search.provider = 'algolia'`
 * 时才会加载 Algolia 客户端脚本，避免默认情况下产生额外网络请求。
 */
import type { SearchHit, SearchProvider, SearchResult } from './types';
import { highlightHtml, buildSnippet } from './highlight';

const ALGOLIA_CDN = 'https://cdn.jsdelivr.net/npm/algoliasearch@4/dist/algoliasearch-lite.umd.js';

export interface AlgoliaConfig {
  appId: string;
  apiKey: string;
  indexName: string;
}

/** Algolia 索引的最小接口 */
interface AlgoliaIndex {
  search(
    query: string,
    options?: Record<string, unknown>
  ): Promise<{
    hits: Array<Record<string, any>>;
    nbHits: number;
    nbPages: number;
    page: number;
  }>;
}

declare global {
  interface Window {
    algoliasearch?: (
      appId: string,
      apiKey: string
    ) => { initIndex: (name: string) => AlgoliaIndex };
  }
}

let scriptPromise: Promise<boolean> | null = null;

/** 按需注入 Algolia UMD 脚本 */
function loadAlgoliaScript(): Promise<boolean> {
  if (window.algoliasearch) return Promise.resolve(true);

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = ALGOLIA_CDN;
      script.async = true;
      script.onload = () => resolve(Boolean(window.algoliasearch));
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }

  return scriptPromise;
}

/** 把 Algolia 的 <em> 高亮转换为站点统一的 mark 样式 */
function toHighlightHtml(value?: string): string {
  if (!value) return '';
  return value.replace(/<em>/g, '<mark class="search-hl">').replace(/<\/em>/g, '</mark>');
}

export class AlgoliaSearchProvider implements SearchProvider {
  readonly name = 'algolia' as const;

  private config: AlgoliaConfig;
  private pageSize: number;
  private index: AlgoliaIndex | null = null;

  constructor(config: AlgoliaConfig, pageSize = 10) {
    this.config = config;
    this.pageSize = pageSize;
  }

  /** 配置是否完整 */
  static isConfigured(config: AlgoliaConfig): boolean {
    return Boolean(config.appId && config.apiKey && config.indexName);
  }

  async init(): Promise<void> {
    if (this.index) return;

    const ready = await loadAlgoliaScript();
    if (!ready || !window.algoliasearch) {
      throw new Error('Algolia 客户端加载失败');
    }

    const client = window.algoliasearch(this.config.appId, this.config.apiKey);
    this.index = client.initIndex(this.config.indexName);
  }

  async search(query: string, page: number): Promise<SearchResult> {
    await this.init();

    const response = await this.index!.search(query, {
      page,
      hitsPerPage: this.pageSize,
      attributesToSnippet: ['content:30'],
      snippetEllipsisText: '…',
    });

    const hits: SearchHit[] = response.hits.map((hit) => ({
      id: String(hit.objectID ?? hit.id ?? ''),
      title: String(hit.title ?? ''),
      route: String(hit.route ?? hit.url ?? ''),
      cover: hit.cover as string | undefined,
      tags: (hit.tags as string[]) || [],
      categories: (hit.categories as string[]) || [],
      date: hit.date as string | undefined,
      titleHtml:
        toHighlightHtml(hit._highlightResult?.title?.value) ||
        highlightHtml(String(hit.title ?? ''), query.split(/\s+/).filter(Boolean)),
      snippetHtml:
        toHighlightHtml(hit._snippetResult?.content?.value) ||
        buildSnippet(String(hit.content ?? ''), query.split(/\s+/).filter(Boolean)),
    }));

    return {
      hits,
      total: response.nbHits,
      page,
      pageSize: this.pageSize,
    };
  }
}
