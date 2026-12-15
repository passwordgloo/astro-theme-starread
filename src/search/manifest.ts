/**
 * 搜索索引清单读取
 *
 * 单独抽出一个不含 FlexSearch 依赖的模块，
 * 让「随机文章」这类只需要清单/分片地址的功能不必把检索引擎打进包里。
 */
import type { SearchDoc, SearchManifest } from './types';

const MANIFEST_URL = '/search/index.json';
const SHARD_CACHE_PREFIX = 'starread-search:';

let manifestPromise: Promise<SearchManifest | null> | null = null;

/** 读取清单（进程内缓存） */
export function loadSearchManifest(): Promise<SearchManifest | null> {
  if (!manifestPromise) {
    manifestPromise = fetch(MANIFEST_URL)
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null);
  }
  return manifestPromise;
}

/** 读取指定语言的分片，带 sessionStorage 缓存 */
export async function loadLangShard(lang: string): Promise<SearchDoc[]> {
  const manifest = await loadSearchManifest();
  if (!manifest) return [];

  const entry = manifest.languages.find((item) => item.lang === lang);
  if (!entry) return [];

  const cacheKey = `${SHARD_CACHE_PREFIX}${manifest.generatedAt}:${lang}`;

  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached) as SearchDoc[];
  } catch {
    // sessionStorage 不可用时直接走网络
  }

  const response = await fetch(entry.file);
  if (!response.ok) return [];

  const docs = (await response.json()) as SearchDoc[];

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(docs));
  } catch {
    // 超出配额时放弃缓存
  }

  return docs;
}
