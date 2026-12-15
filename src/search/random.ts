/**
 * 随机文章跳转
 *
 * 只从「当前语言」的分片里挑选，避免随机跳到其他语言的页面；
 * 同时跳过当前正在阅读的文章。
 */
import { loadLangShard } from './manifest';

export interface RandomArticleOptions {
  languages: string[];
  defaultLang: string;
}

function detectLang(languages: string[], defaultLang: string): string {
  const first = window.location.pathname.replace(/^\/|\/$/g, '').split('/')[0];
  return languages.includes(first) ? first : defaultLang;
}

/** 随机打开一篇当前语言的文章 */
export async function openRandomArticle({ languages, defaultLang }: RandomArticleOptions) {
  const lang = detectLang(languages, defaultLang);
  const docs = await loadLangShard(lang);

  const candidates = docs.filter((doc) => doc.route !== window.location.pathname);
  if (candidates.length === 0) return;

  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  window.location.href = pick.route;
}
