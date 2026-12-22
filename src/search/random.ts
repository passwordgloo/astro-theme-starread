/**
 * 随机文章跳转
 *
 * 只从「当前语言」的分片里挑选，避免随机跳到其他语言的页面；
 * 同时跳过当前正在阅读的文章。
 *
 * 跳转目标按「发布时间 + 修改时间」加权：越新的文章被抽中的概率越高，
 * 这样随机入口不会总是把访客送到几年前的旧文。
 */
import { loadLangShard } from './manifest';
import type { SearchDoc } from './types';

export interface RandomArticleOptions {
  languages: string[];
  defaultLang: string;
  /** 是否按新旧加权，默认 true */
  weightByRecency?: boolean;
}

const DAY = 24 * 60 * 60 * 1000;

function detectLang(languages: string[], defaultLang: string): string {
  const first = window.location.pathname.replace(/^\/|\/$/g, '').split('/')[0];
  return languages.includes(first) ? first : defaultLang;
}

/** 距今天数，时间缺失或非法时返回 null */
function ageInDays(value: string | undefined, now: number): number | null {
  if (!value) return null;
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return null;
  return Math.max(0, (now - time) / DAY);
}

/**
 * 单篇文章的抽中权重
 *
 * 基数为 1，保证老文章仍有概率被抽中；
 * 发布时间半年内的文章额外加分，最近修改过的文章再加一份更重的分，
 * 索引里带阅读量时（如接入统计后回填）也会按量级计入。
 */
function weightOf(doc: SearchDoc, now: number): number {
  let weight = 1;

  const publishedAge = ageInDays(doc.date, now);
  if (publishedAge !== null) weight += 4 / (1 + publishedAge / 180);

  const updatedAge = ageInDays(doc.updated, now);
  if (updatedAge !== null) weight += 6 / (1 + updatedAge / 90);

  if (typeof doc.views === 'number' && doc.views > 0) {
    weight += Math.min(4, Math.log10(doc.views + 1));
  }

  return weight;
}

/** 按权重抽取一条 */
function pickWeighted(docs: SearchDoc[]): SearchDoc {
  const now = Date.now();
  const weights = docs.map((doc) => weightOf(doc, now));
  const total = weights.reduce((sum, weight) => sum + weight, 0);

  let threshold = Math.random() * total;
  for (let index = 0; index < docs.length; index++) {
    threshold -= weights[index];
    if (threshold <= 0) return docs[index];
  }

  return docs[docs.length - 1];
}

/** 随机打开一篇当前语言的文章 */
export async function openRandomArticle({
  languages,
  defaultLang,
  weightByRecency = true,
}: RandomArticleOptions) {
  const lang = detectLang(languages, defaultLang);
  const docs = await loadLangShard(lang);

  const candidates = docs.filter((doc) => doc.route !== window.location.pathname);
  if (candidates.length === 0) return;

  const pick = weightByRecency
    ? pickWeighted(candidates)
    : candidates[Math.floor(Math.random() * candidates.length)];

  window.location.href = pick.route;
}
