/**
 * 搜索结果高亮与摘要
 *
 * 一律先转义再包高亮标签，避免把索引里的原始 HTML 注入页面。
 */

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(text: string): string {
  return String(text ?? '').replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);
}

/** 拆分查询词：按空白切分，过滤空串并去重 */
export function splitTerms(query: string): string[] {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);

  return Array.from(new Set(terms));
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 高亮文本中的查询词
 *
 * 输入会被转义，只有匹配片段被包进 `<mark class="search-hl">`。
 */
export function highlightHtml(text: string, terms: string[]): string {
  const safeText = escapeHtml(text);
  if (terms.length === 0) return safeText;

  // 长词优先，避免短词先匹配把长词切碎
  const sorted = [...terms].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${sorted.map(escapeRegExp).join('|')})`, 'gi');

  return safeText.replace(pattern, '<mark class="search-hl">$1</mark>');
}

/**
 * 由正文生成带高亮的摘要
 *
 * 优先从首个命中位置向前后各取一段，命中不在正文时退回开头。
 */
export function buildSnippet(text: string, terms: string[], radius = 100): string {
  const plain = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!plain) return '';

  let start = 0;
  if (terms.length > 0) {
    const lower = plain.toLowerCase();
    const positions = terms
      .map((term) => lower.indexOf(term))
      .filter((index) => index >= 0)
      .sort((a, b) => a - b);

    if (positions.length > 0) {
      start = Math.max(0, positions[0] - Math.floor(radius / 2));
    }
  }

  const slice = plain.slice(start, start + radius * 2);
  const prefix = start > 0 ? '…' : '';
  const suffix = start + radius * 2 < plain.length ? '…' : '';

  return `${prefix}${highlightHtml(slice, terms)}${suffix}`;
}
