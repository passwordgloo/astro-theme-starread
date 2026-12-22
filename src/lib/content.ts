/**
 * 内容条目解析与多语言永久链接
 *
 * 设计要点：
 * 1. 版式由 frontmatter 的 `layout` 决定（blog / doc / post / page），
 *    不再由目录名推断，目录只用来组织文件；
 * 2. 每篇文章用 `permalink` 作为 URL，缺省回退到文件名，
 *    因此文件名可以使用中文；
 * 3. 跨语言互链由 `translationKey` 关联，缺省取「去掉语言前缀的路径」，
 *    不同语言保持同名文件即可自动配对，文件名不同时显式写 `translationKey`；
 * 4. 构建期统一缓存解析结果，避免各页面重复读取与重复计算。
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { statSync } from 'node:fs';
import { themeConfig } from '../../starread.config';
import { DEFAULT_LANG } from './i18n';
import { parseEntryPath, titleFromSegments, sortSidebarTree, type SidebarItem } from './collection';
import { countWords, getAuthorInfo } from './format';

/** 版式种类 */
export type LayoutKind = 'blog' | 'doc' | 'post' | 'page';

/** 内容集合条目类型 */
export type ContentEntry = CollectionEntry<'content'>;

/** 归一化后的内容条目 */
export interface ResolvedEntry {
  /** 原始集合条目 */
  entry: ContentEntry;
  id: string;
  /** 语言代码 */
  lang: string;
  /** 去掉语言前缀后的路径段 */
  segments: string[];
  /** 目录分组（路径第一段），doc 版式用它划分合集 */
  group: string;
  /** 版式种类 */
  layout: LayoutKind;
  /** 永久链接（语言内唯一） */
  permalink: string;
  /** 可访问地址（自动补语言前缀） */
  url: string;
  /** 跨语言互链键 */
  translationKey: string;
  title: string;
  date?: Date;
  /** 最近修改时间：优先取 frontmatter 的 updated，否则取文件系统 mtime */
  updated?: Date;
  cover: string;
  categories: string[];
  tags: string[];
  order?: number;
  /** 轮播排序权重：只有写了 swiper 的文章才进入首页轮播 */
  swiper?: number;
  sidebar?: SidebarItem[];
  body: string;
  wordCount: number;
  author: { name: string; avatar: string; [key: string]: unknown };
}

/** 内置版式名 */
export const BUILTIN_LAYOUT_NAMES: Record<LayoutKind, string> = {
  blog: 'blog',
  doc: 'doc',
  post: 'post',
  page: 'page',
};

/** 版式别名（配置里可把 blog 改成 article 等更直观的名称） */
export function layoutAliases(): Record<LayoutKind, string> {
  return {
    ...BUILTIN_LAYOUT_NAMES,
    ...(themeConfig.collections?.layouts || {}),
  } as Record<LayoutKind, string>;
}

/** frontmatter 的 layout 取值 → 版式种类 */
export function resolveLayoutKind(raw?: string): LayoutKind {
  const name = String(raw || '').trim().toLowerCase();
  const aliases = layoutAliases();

  for (const kind of Object.keys(aliases) as LayoutKind[]) {
    if (aliases[kind].toLowerCase() === name) return kind;
  }

  return 'blog';
}

/** 去掉首尾斜杠 */
function trimSlashes(value: string): string {
  return value.replace(/^\/+|\/+$/g, '');
}

/** 语言 + 永久链接 → 站点地址 */
export function entryUrl(lang: string, permalink: string): string {
  const path = `/${trimSlashes(permalink)}`;
  return lang === DEFAULT_LANG ? path : `/${lang}${path}`;
}

/** 统一把单值 / 数组归一化为字符串数组 */
function normalizeList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === 'string' && value.trim()) return [value.trim()];
  return [];
}

/**
 * 读取源文件的修改时间
 *
 * 构建期 Node 可以直接拿到文件属性，因此「修改时间」不需要用户手写；
 * 想在 frontmatter 里显式指定时用 `updated` 覆盖即可。
 */
function entryMtime(entry: ContentEntry): Date | undefined {
  const filePath = (entry as { filePath?: string }).filePath;
  if (!filePath) return undefined;

  try {
    return statSync(filePath).mtime;
  } catch {
    return undefined;
  }
}

/** 解析单条内容 */
export function resolveEntry(entry: ContentEntry): ResolvedEntry {
  const { lang, segments } = parseEntryPath(entry.id);
  const data = entry.data as ContentEntry['data'] & Record<string, any>;

  const permalink = trimSlashes(String(data.permalink || '')) || trimSlashes(segments.join('/'));

  return {
    entry,
    id: entry.id,
    lang,
    segments,
    group: segments[0] || '',
    layout: resolveLayoutKind(data.layout),
    permalink,
    url: entryUrl(lang, permalink),
    translationKey: String(data.translationKey || segments.join('/')),
    title: data.title || titleFromSegments(segments),
    date: data.date instanceof Date ? data.date : data.date ? new Date(data.date) : undefined,
    updated: data.updated instanceof Date ? data.updated : data.updated ? new Date(data.updated) : entryMtime(entry),
    cover: data.cover || themeConfig.defaultCover,
    categories: normalizeList(data.categories),
    tags: normalizeList(data.tags),
    order: typeof data.order === 'number' ? data.order : undefined,
    swiper: typeof data.swiper === 'number' ? data.swiper : undefined,
    sidebar: Array.isArray(data.sidebar) ? data.sidebar : undefined,
    body: entry.body ?? '',
    wordCount: countWords(entry.body ?? ''),
    author: getAuthorInfo(data.author),
  };
}

/** 按日期倒序 */
export function byDateDesc(a: ResolvedEntry, b: ResolvedEntry): number {
  return (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0);
}

async function readEntries(): Promise<ResolvedEntry[]> {
  const entries = await getCollection('content');
  return entries
    .filter((entry) => entry.data.published !== false)
    .map(resolveEntry)
    .sort(byDateDesc);
}

let entryCache: Promise<ResolvedEntry[]> | null = null;

/**
 * 读取全部已发布内容
 *
 * 构建期只解析一次（Astro 会并行预渲染多个页面）；
 * 开发环境不缓存，保证编辑文章后立即生效。
 */
export function loadEntries(): Promise<ResolvedEntry[]> {
  if (import.meta.env.DEV) return readEntries();

  if (!entryCache) entryCache = readEntries();
  return entryCache;
}

/** 只保留指定语言的内容 */
export function filterByLang(entries: ResolvedEntry[], lang: string): ResolvedEntry[] {
  return entries.filter((entry) => entry.lang === lang);
}

async function buildTranslationMap(): Promise<Map<string, Record<string, string>>> {
  const entries = await loadEntries();
  const map = new Map<string, Record<string, string>>();

  for (const item of entries) {
    const bucket = map.get(item.translationKey) ?? {};
    if (!bucket[item.lang]) bucket[item.lang] = item.url;
    map.set(item.translationKey, bucket);
  }

  return map;
}

let translationCache: Promise<Map<string, Record<string, string>>> | null = null;

/**
 * translationKey → { 语言: 地址 } 映射
 *
 * 语言切换器据此在「同一篇文章的不同语言版本」之间跳转，
 * 而不是简单替换语言前缀。
 */
export function loadTranslationMap(): Promise<Map<string, Record<string, string>>> {
  if (import.meta.env.DEV) return buildTranslationMap();

  if (!translationCache) translationCache = buildTranslationMap();
  return translationCache;
}

/** 取当前文章在所有语言下的地址 */
export async function getAlternates(item: ResolvedEntry): Promise<Record<string, string> | null> {
  const map = await loadTranslationMap();
  return map.get(item.translationKey) ?? null;
}

/**
 * 生成 doc 版式的左侧目录
 *
 * 同一语言、同一分组（路径首段）的 doc 文章会组成一棵目录树，
 * 目录名来自中间层级，链接指向各文章的永久链接。
 */
export function buildDocSidebar(current: ResolvedEntry, entries: ResolvedEntry[]): SidebarItem[] {
  const siblings = entries.filter(
    (item) => item.layout === 'doc' && item.lang === current.lang && item.group === current.group
  );

  const root: SidebarItem[] = [];

  for (const item of siblings) {
    // 去掉分组目录后的相对层级
    const relative = item.segments.slice(1);

    if (relative.length <= 1) {
      root.push({ text: item.title, link: item.url, order: item.order });
      continue;
    }

    let level = root;

    for (const segment of relative.slice(0, -1)) {
      let node = level.find((it) => !it.link && it.text === segment);
      if (!node) {
        node = { text: segment, items: [] };
        level.push(node);
      }
      node.items = node.items || [];
      level = node.items;
    }

    level.push({ text: item.title, link: item.url, order: item.order });
  }

  return sortSidebarTree(root);
}
