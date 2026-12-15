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

/** 统一日期展示格式：YYYY-MM-DD HH:mm:ss */
export function formatDate(dateString?: string | Date): string {
  if (typeof dateString === 'string' && dateString.includes(' ')) {
    return dateString;
  }

  let date: Date;
  if (!dateString) {
    date = new Date();
  } else if (dateString instanceof Date) {
    date = dateString;
  } else {
    date = new Date(dateString);
  }

  if (isNaN(date.getTime())) {
    return typeof dateString === 'string' ? dateString : '';
  }

  return dateFormatter.format(date).replace(/\//g, '-');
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
