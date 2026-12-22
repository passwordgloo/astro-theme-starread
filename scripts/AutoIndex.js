#!/usr/bin/env node

/**
 * 生成搜索索引
 *
 * 原先所有语言、全部正文都塞进 public/data.json，页面一打开就要下载整份索引。
 * 现在改为按语言分片：
 *
 *   public/search/index.json     清单（语言、分片地址、条目数、生成时间）
 *   public/search/<lang>.json    该语言的全部条目
 *
 * 前端只加载当前语言的分片，并且推迟到用户真正打开搜索时才请求。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  parseFrontmatter,
  countMarkdownFiles,
  showProgress,
} from './Utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const contentDir = path.join(process.cwd(), 'src/content');
const outputDir = path.join(process.cwd(), 'public/search');
const legacyOutputPath = path.join(process.cwd(), 'public/data.json');
const astroConfigPath = path.join(process.cwd(), 'astro.config.mjs');

const SUPPORTED_LANGS = ['zh', 'en', 'ja', 'ko', 'ru'];
const DEFAULT_LANG = 'zh';
const MARKDOWN_EXT = ['.md', '.mdx'];

/** 单条正文上限，避免个别超长文章把分片撑爆 */
const MAX_CONTENT_LENGTH = 20000;

let siteUrl = '';
try {
  const configContent = fs.readFileSync(astroConfigPath, 'utf8');
  const siteMatch = configContent.match(/site:\s*["']([^"']+)["']/);
  if (siteMatch && siteMatch[1]) {
    siteUrl = siteMatch[1].replace(/\/$/, '');
  }
} catch (error) {
  console.warn('读取astro.config.mjs文件失败:', error.message);
}

/**
 * 去除图片、HTML 注释与多余的 Markdown 修饰符，只保留可检索正文
 */
function stripMarkdown(text) {
  if (!text) return '';

  return text
    .replace(/\r\n?/g, '\n')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/<img\s[^>]*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    // 链接保留文字，去掉地址
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    // 代码块围栏标记去掉，代码内容保留
    .replace(/^\s*```[^\n]*$/gm, '')
    .replace(/`{1,3}/g, '')
    // 标题 / 引用 / 列表 / 强调标记
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    // 压缩空白
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

/** 解析条目路径，得到语言与集合内相对路径 */
function parseEntryPath(filePath) {
  const pathParts = filePath.split(path.sep);
  const contentIndex = pathParts.indexOf('content');
  if (contentIndex === -1) {
    return { lang: DEFAULT_LANG, segments: [] };
  }

  const segments = pathParts.slice(contentIndex + 1);
  const first = segments[0];

  if (SUPPORTED_LANGS.includes(first)) {
    return { lang: first, segments: segments.slice(1) };
  }
  return { lang: DEFAULT_LANG, segments };
}

/** 去掉扩展名 */
function stripExt(name) {
  return name.replace(/\.(md|mdx)$/i, '');
}

/** 由永久链接推导访问地址，规则与 src/pages/[...slug].astro 保持一致 */
function toRoute(lang, permalink) {
  return lang === DEFAULT_LANG ? `/${permalink}` : `/${lang}/${permalink}`;
}

function walkMarkdown(dir, onFile) {
  if (!fs.existsSync(dir)) return;
  for (const item of fs.readdirSync(dir)) {
    const itemPath = path.join(dir, item);
    const stats = fs.statSync(itemPath);
    if (stats.isDirectory()) {
      walkMarkdown(itemPath, onFile);
    } else if (MARKDOWN_EXT.includes(path.extname(item).toLowerCase())) {
      onFile(itemPath);
    }
  }
}

/** 内容有变化时才写盘，避免重复构建产生无意义的文件改动 */
function writeIfChanged(filePath, content) {
  if (fs.existsSync(filePath) && fs.readFileSync(filePath, 'utf8') === content) {
    return false;
  }
  fs.writeFileSync(filePath, content, 'utf8');
  return true;
}

export function generateIndex() {
  const totalFiles = countMarkdownFiles(contentDir);

  if (totalFiles === 0) {
    console.log('未找到 markdown 文件');
    return;
  }

  /** @type {Record<string, Array<object>>} */
  const shards = {};
  const progress = { processed: 0, total: totalFiles };

  walkMarkdown(contentDir, (itemPath) => {
    try {
      const fileContent = fs.readFileSync(itemPath, 'utf8');
      const { data, content } = parseFrontmatter(fileContent);

      // 未发布内容与空白页面不进入搜索索引
      if (data.published === false) return;
      if (String(data.layout || 'blog').toLowerCase() === 'page') return;

      const { lang, segments } = parseEntryPath(itemPath);
      const id = segments.map(stripExt).join('/');
      const permalink = String(data.permalink || id).replace(/^\/+|\/+$/g, '');

      const normalizedCover = data.cover || '';
      const cover =
        normalizedCover && !normalizedCover.startsWith('http') && siteUrl
          ? siteUrl + normalizedCover
          : normalizedCover;

      shards[lang] = shards[lang] || [];
      shards[lang].push({
        id: lang === DEFAULT_LANG ? id : `${lang}/${id}`,
        title: data.title || 'Untitled',
        route: toRoute(lang, permalink),
        cover,
        categories: Array.isArray(data.categories)
          ? data.categories
          : data.categories
            ? [data.categories]
            : [],
        tags: Array.isArray(data.tags) ? data.tags : data.tags ? [data.tags] : [],
        date: data.date || '',
        // 修改时间取自文件系统，供「随机文章」按新旧加权
        updated: data.updated || fs.statSync(itemPath).mtime.toISOString(),
        content: stripMarkdown(content).slice(0, MAX_CONTENT_LENGTH),
      });

      progress.processed++;
      showProgress(progress.processed, progress.total, '📄 正在处理内容');
    } catch (error) {
      console.error(`处理文件 ${itemPath} 失败:`, error.message);
    }
  });

  process.stdout.write('\n');

  fs.mkdirSync(outputDir, { recursive: true });

  const languages = [];
  let changed = false;

  for (const [lang, entries] of Object.entries(shards)) {
    entries.sort((a, b) => String(b.date).localeCompare(String(a.date)));

    const fileName = `${lang}.json`;
    if (writeIfChanged(path.join(outputDir, fileName), JSON.stringify(entries))) {
      changed = true;
    }

    languages.push({
      lang,
      file: `/search/${fileName}`,
      count: entries.length,
    });
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    total: languages.reduce((sum, item) => sum + item.count, 0),
    languages,
  };

  // 分片没有变化时保留原有清单，避免每次构建都刷新 generatedAt
  if (changed || !fs.existsSync(path.join(outputDir, 'index.json'))) {
    fs.writeFileSync(
      path.join(outputDir, 'index.json'),
      JSON.stringify(manifest, null, 2),
      'utf8'
    );
  }

  // 旧版整份索引不再生成，避免与新分片重复占用仓库体积
  if (fs.existsSync(legacyOutputPath)) {
    fs.rmSync(legacyOutputPath);
  }

  console.log(`📝 搜索索引生成成功: ${outputDir}（${languages.length} 个语言分片）`);
}

/** 读取所有分片，供 Algolia 推送复用 */
export function readAllShards() {
  if (!fs.existsSync(outputDir)) return [];

  return fs
    .readdirSync(outputDir)
    .filter((name) => name.endsWith('.json') && name !== 'index.json')
    .flatMap((name) => {
      const lang = name.replace(/\.json$/, '');
      const entries = JSON.parse(fs.readFileSync(path.join(outputDir, name), 'utf8'));
      return entries.map((entry) => ({ ...entry, lang }));
    });
}

if (import.meta.url === new URL(process.argv[1], import.meta.url).href) {
  console.log('🔍 开始生成索引文件...');
  generateIndex();
  console.log('🎉 索引文件生成完成');
}

export default function autoIndex() {
  return {
    name: 'auto-index',
    hooks: {
      'astro:config:setup': async () => {
        console.log('✨ 自动生成索引文件...');
        try {
          generateIndex();
          console.log('🎉 索引文件生成完成');
        } catch (error) {
          console.error(`❌ 生成索引文件失败: ${error.message}`);
          throw error;
        }
      },
    },
  };
}
