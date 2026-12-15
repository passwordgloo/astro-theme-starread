/**
 * 本地搜索提供方（FlexSearch）
 *
 * 数据来自构建期生成的语言分片 `public/search/<lang>.json`：
 * - 首次搜索时才请求，且只请求当前语言
 * - FlexSearch 负责前缀/模糊匹配与相关性排序
 * - 组合多个查询词时按「命中词数 + 标题命中」自行加权，行为可控
 */
import { Document } from 'flexsearch';
import type { SearchDoc, SearchProvider, SearchResult } from './types';
import { buildSnippet, highlightHtml, splitTerms } from './highlight';
import { loadLangShard } from './manifest';

/** 单次检索候选上限 */
const MAX_CANDIDATES = 200;

/** 送入 FlexSearch 的扁平文档 */
interface IndexDoc {
  id: string;
  title: string;
  content: string;
  tags: string;
}

/** 中日韩字符逐字切分，让中文/日文也能按字检索 */
function separateCjk(text: string): string {
  return text.replace(
    /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g,
    (char) => ` ${char} `
  );
}

/** 索引/查询共用的归一化，保证两侧分词规则一致 */
function normalize(text: string): string {
  return separateCjk(String(text ?? '').toLowerCase()).replace(/\s+/g, ' ').trim();
}

export class LocalSearchProvider implements SearchProvider {
  readonly name = 'local' as const;

  private index: Document<IndexDoc> | null = null;
  private byId = new Map<string, SearchDoc>();
  private lang = '';
  private pageSize: number;

  constructor(pageSize = 10) {
    this.pageSize = pageSize;
  }

  async init(lang: string): Promise<void> {
    if (this.index && this.lang === lang) return;

    const docs = await loadLangShard(lang);
    this.lang = lang;
    this.byId = new Map(docs.map((doc) => [doc.id, doc]));

    this.index = new Document<IndexDoc>({
      document: {
        id: 'id',
        index: ['title', 'content', 'tags'],
      },
      tokenize: 'forward',
      resolution: 9,
      cache: 100,
    });

    for (const doc of docs) {
      this.index.add({
        id: doc.id,
        title: normalize(doc.title),
        content: normalize(doc.content || ''),
        tags: normalize((doc.tags || []).join(' ')),
      });
    }
  }

  async search(query: string, page: number, lang: string): Promise<SearchResult> {
    await this.init(lang);

    const empty: SearchResult = { hits: [], total: 0, page, pageSize: this.pageSize };
    if (!this.index) return empty;

    const terms = splitTerms(query);
    if (terms.length === 0) return empty;

    /** id → { 命中词数, 是否命中标题 } */
    const stats = new Map<string, { matched: number; inTitle: boolean }>();

    for (const term of terms) {
      const normalizedTerm = normalize(term);
      if (!normalizedTerm) continue;

      // 归一化后可能被拆成多个字符，逐个子词检索再合并
      const subTerms = normalizedTerm.split(' ').filter(Boolean);

      for (const subTerm of subTerms) {
        const results = this.index.search(subTerm, {
          limit: MAX_CANDIDATES,
          merge: true,
        }) as Array<{ id: string }>;

        for (const result of results) {
          const current = stats.get(result.id) || { matched: 0, inTitle: false };
          current.matched += 1;
          const doc = this.byId.get(result.id);
          if (doc && doc.title.toLowerCase().includes(term.toLowerCase())) {
            current.inTitle = true;
          }
          stats.set(result.id, current);
        }
      }
    }

    // 模糊兜底：FlexSearch 无命中时退化为子串扫描
    if (stats.size === 0) {
      const lowered = query.trim().toLowerCase();
      for (const doc of this.byId.values()) {
        const haystack = `${doc.title}\n${doc.content || ''}\n${(doc.tags || []).join(' ')}`.toLowerCase();
        if (haystack.includes(lowered)) {
          stats.set(doc.id, { matched: terms.length, inTitle: doc.title.toLowerCase().includes(lowered) });
        }
      }
    }

    const ranked = [...stats.entries()]
      .sort((a, b) => {
        if (a[1].inTitle !== b[1].inTitle) return a[1].inTitle ? -1 : 1;
        if (a[1].matched !== b[1].matched) return b[1].matched - a[1].matched;
        const dateA = String(this.byId.get(a[0])?.date || '');
        const dateB = String(this.byId.get(b[0])?.date || '');
        return dateB.localeCompare(dateA);
      })
      .map(([id]) => this.byId.get(id))
      .filter((doc): doc is SearchDoc => Boolean(doc));

    const total = ranked.length;
    const start = page * this.pageSize;
    const pageDocs = ranked.slice(start, start + this.pageSize);

    return {
      total,
      page,
      pageSize: this.pageSize,
      hits: pageDocs.map((doc) => ({
        ...doc,
        titleHtml: highlightHtml(doc.title, terms),
        snippetHtml: buildSnippet(doc.content || '', terms),
      })),
    };
  }
}
