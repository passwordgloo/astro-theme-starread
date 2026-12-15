/**
 * 侧边栏目录工具
 *
 * 只负责「目录节点」本身：解析条目路径、排序、递归排序目录树。
 * 条目的版式、永久链接等语义信息由 `content.ts` 负责。
 */
import { DEFAULT_LANG, SUPPORTED_LANGS } from './i18n';

/** 侧边栏目录节点 */
export interface SidebarItem {
  /** 显示名称 */
  text: string;
  /** 链接；有子节点时可选 */
  link?: string;
  /** 子节点 */
  items?: SidebarItem[];
  /** 排序权重（数字越小越靠前，优先于标题排序） */
  order?: number;
}

/** 解析条目 id，剥离语言前缀 */
export function parseEntryPath(id: string): { lang: string; segments: string[] } {
  const segments = id.split('/').filter(Boolean);
  if (SUPPORTED_LANGS.includes(segments[0])) {
    return { lang: segments[0], segments: segments.slice(1) };
  }
  return { lang: DEFAULT_LANG, segments };
}

/** 由路径段推导缺省标题：去掉开头的排序数字与分隔符 */
export function titleFromSegments(segments: string[]): string {
  const last = segments[segments.length - 1] || '';
  return last.replace(/^\d+[-_.\s]*/, '') || last;
}

/**
 * 排序键解析
 *
 * 规则：配置了 order 的按 order 升序；否则以阿拉伯数字开头的按数值升序，
 * 其余按英文名称首字母排序。
 */
function sortKeyOf(item: SidebarItem): { numeric: number | null; text: string } {
  const match = /^\s*(\d+)/.exec(item.text);
  return {
    numeric: match ? Number(match[1]) : null,
    text: item.text,
  };
}

/** 侧边栏同级排序 */
export function compareSidebarItems(a: SidebarItem, b: SidebarItem): number {
  const orderA = a.order ?? null;
  const orderB = b.order ?? null;

  if (orderA !== null && orderB !== null) return orderA - orderB;
  if (orderA !== null) return -1;
  if (orderB !== null) return 1;

  const ka = sortKeyOf(a);
  const kb = sortKeyOf(b);

  if (ka.numeric !== null && kb.numeric !== null) return ka.numeric - kb.numeric;
  if (ka.numeric !== null) return -1;
  if (kb.numeric !== null) return 1;

  return ka.text.localeCompare(kb.text, 'en');
}

/** 递归排序侧边栏树 */
export function sortSidebarTree(items: SidebarItem[]): SidebarItem[] {
  return [...items]
    .sort(compareSidebarItems)
    .map((item) => (item.items ? { ...item, items: sortSidebarTree(item.items) } : item));
}

/** post 的左侧边栏目录来自 frontmatter，只做排序 */
export function buildPostSidebar(frontmatterSidebar?: SidebarItem[]): SidebarItem[] {
  if (!Array.isArray(frontmatterSidebar)) return [];
  return sortSidebarTree(frontmatterSidebar);
}
