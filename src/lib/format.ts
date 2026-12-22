/**
 * 格式化与内容处理工具
 */
import type { Author, ProcessedAuthor } from '../../scripts/type/frontmatter';
import { themeConfig } from '../../starread.config';
import { DEFAULT_LANG, getLocale } from './i18n';

/** 生成随机十六进制字符串（用于元素 id 等） */
export function generateHexString(length: number = 6): string {
  const safeLength = Math.max(2, Math.min(32, length));
  try {
    const array = new Uint8Array(Math.ceil(safeLength / 2));
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, safeLength);
  } catch {
    const chars = '0123456789abcdef';
    let result = '';
    for (let i = 0; i < safeLength; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
}

/** 统一的日期格式化器（构建期复用，避免每次调用都新建 Intl 实例） */
const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

/** 是否启用相对时间（客户端按访问时间换算「3 天前」） */
export const RELATIVE_TIME_ENABLED = themeConfig.date?.relative === true;

/** 构建年份：用于判断「当年」并省略年份 */
const buildYear = new Date().getFullYear();

/** 把各种输入统一成 Date，非法值返回 undefined */
export function toDate(value?: string | Date | null): Date | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/**
 * 日期展示
 *
 * - 当年：`12-22`
 * - 跨年：`2024-12-22`
 *
 * 静态站点在构建期无法得知访问时间，所以这里输出绝对日期，
 * 开启 `date.relative` 后由浏览器把 `<time datetime>` 内的文本替换成相对时间。
 */
export function formatDate(value?: string | Date | null): string {
  if (typeof value === 'string' && value.includes(' ')) {
    return value;
  }

  const date = toDate(value) ?? new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return date.getFullYear() === buildYear
    ? `${month}-${day}`
    : `${date.getFullYear()}-${month}-${day}`;
}

/** 带时分秒的完整时间（文章页等需要精确时间的场景） */
export function formatDateTime(value?: string | Date | null): string {
  const date = toDate(value);
  if (!date) return '';
  return dateFormatter.format(date).replace(/\//g, '-');
}

/** `<time datetime>` 属性值，相对时间脚本据此计算 */
export function toDateTimeAttr(value?: string | Date | null): string {
  const date = toDate(value);
  return date ? date.toISOString() : '';
}

/** 取封面地址，缺省回退主题默认封面 */
export function getCoverImage(cover?: string): string {
  return cover || themeConfig.defaultCover || '/defaultCover.jpg';
}

/** 作者信息补全 */
export function getAuthorInfo(author?: Author): ProcessedAuthor {
  const locale = getLocale(DEFAULT_LANG);
  return {
    name: author?.name || locale.widget?.author?.name || 'Anonymous',
    avatar: author?.avatar || themeConfig.widget.author.avatar || '/defaultAvatar.jpg',
  };
}

/** 按日期倒序排序内容条目 */
export function sortEntriesByDate<T extends { data: { date?: string | Date } }>(entries: T[]): T[] {
  return [...entries].sort((a, b) => {
    const getTime = (d?: string | Date) => {
      if (!d) return 0;
      const time = new Date(d).getTime();
      return isNaN(time) ? 0 : time;
    };
    return getTime(b.data.date) - getTime(a.data.date);
  });
}

/** 统计中英文字数 */
export function countWords(text: string): number {
  if (!text) return 0;
  const plainText = text.replace(/<[^>]*>/g, '');
  const chineseChars = (plainText.match(/[\u4e00-\u9fa5]/g) || []).length;
  const englishWords = (plainText.match(/\b[a-zA-Z]+\b/g) || []).length;
  return chineseChars + englishWords;
}
