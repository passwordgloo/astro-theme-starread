/**
 * 搜索模块共享类型
 */

/** 索引中的单条文档 */
export interface SearchDoc {
  /** 全局唯一 id（含语言前缀） */
  id: string;
  title: string;
  /** 站点内访问路径 */
  route: string;
  cover?: string;
  categories?: string[];
  tags?: string[];
  date?: string;
  /** 最近修改时间（ISO 字符串），随机文章按新旧加权时使用 */
  updated?: string;
  /** 阅读量（可选，索引里提供时随机文章会把它计入权重） */
  views?: number;
  /** 已剥离 Markdown 的正文 */
  content?: string;
}

/** 渲染所需的命中项 */
export interface SearchHit extends SearchDoc {
  /** 已高亮的标题 HTML */
  titleHtml: string;
  /** 已高亮的摘要 HTML */
  snippetHtml: string;
}

/** 单页搜索结果 */
export interface SearchResult {
  hits: SearchHit[];
  /** 命中总数（本地搜索上限内的数量） */
  total: number;
  page: number;
  pageSize: number;
}

/** 搜索提供方统一接口 */
export interface SearchProvider {
  readonly name: 'local' | 'algolia';
  /** 初始化索引（首次搜索前调用一次） */
  init(lang: string): Promise<void>;
  /** 执行搜索 */
  search(query: string, page: number, lang: string): Promise<SearchResult>;
}

/** 搜索索引清单（public/search/index.json） */
export interface SearchManifest {
  generatedAt: string;
  total: number;
  languages: Array<{
    lang: string;
    file: string;
    count: number;
  }>;
}
