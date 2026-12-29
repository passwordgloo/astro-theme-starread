#!/usr/bin/env node

console.log(`
███████╗████████╗ █████╗  ██████╗      ██████╗ ███████╗ █████╗ ██████╗ 
██╔════╝╚══██╔══╝██╔══██╗ ██╔══██╗     ██╔══██╗██╔════╝██╔══██╗██╔══██╗ 
███████╗   ██║   ███████║ ██████╔╝     ██████╔╝█████╗  ███████║██║  ██║
╚════██║   ██║   ██╔══██║ ██╔══██╗     ██╔══██╗██╔══╝  ██╔══██║██║  ██║
███████║   ██║   ██║  ██║ ██║  ██║     ██║  ██║███████╗██║  ██║██████╔╝    
╚══════╝   ╚═╝   ╚═╝  ╚═╝ ╚═╝  ╚═╝     ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═════╝
`);

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  updateFrontmatter,
  showProgress,
  parseFrontmatter,
  collectMarkdownFiles,
  getLangOfPath,
  randomPermalink,
} from './Utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const packageDir = path.join(__dirname, '..');

/** 升级会覆盖这些文件，仅用于提示用户提前备份，脚本本身不再自动写入 */
const OVERWRITE_HINT_FILES = [
  'starread.config.ts',
  'astro.config.mjs',
  'tsconfig.json',
  'README.md',
  'LICENSE',
];

function getInstalledVersion(currentDir) {
  const nodeModulesPath = path.join(currentDir, 'node_modules', 'astro-theme-starread', 'package.json');
  if (fs.existsSync(nodeModulesPath)) {
    return JSON.parse(fs.readFileSync(nodeModulesPath, 'utf-8')).version;
  }
  return null;
}

/**
 * 主题更新检测（仅提醒，不再自动覆盖本地文件）
 *
 * 升级会覆盖用户的配置文件，自动合并很容易把注释、格式和自定义结构搞坏，
 * 所以这里只做版本对比：发现新版本时打印升级命令，并明确告知哪些文件会被覆盖、
 * 请先备份。是否升级、如何合并，完全交给用户决定。
 */
async function checkThemeUpdate() {
  const currentDir = process.cwd();

  // 在主题仓库自身内开发时跳过：node_modules 里的版本与仓库版本本就可能不一致，
  // 否则每次 dev 都会误报「有新版本」。
  if (path.resolve(currentDir) === path.resolve(packageDir)) {
    return;
  }

  if (!fs.existsSync(path.join(currentDir, 'package.json'))) {
    return;
  }

  const installedVersion = getInstalledVersion(currentDir);
  if (!installedVersion) {
    return;
  }

  const themeVersion = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf-8')).version;

  if (installedVersion === themeVersion) {
    return;
  }

  console.log('');
  console.log('\x1b[33m⚠️  检测到星阅主题有新版本可用！\x1b[0m');
  console.log(`   当前安装：${installedVersion}  →  最新：${themeVersion}`);
  console.log('');
  console.log('\x1b[36m升级命令（任选其一）：\x1b[0m');
  console.log('   pnpm update astro-theme-starread');
  console.log('   npm update astro-theme-starread');
  console.log('   yarn up astro-theme-starread');
  console.log('');
  console.log('\x1b[31m注意：\x1b[0m');
  console.log('   升级会覆盖以下文件，升级前请务必备份：');
  for (const file of OVERWRITE_HINT_FILES) {
    console.log(`     - ${file}`);
  }
  console.log('   其中 starread.config.ts / astro.config.mjs 保存着你的个性化配置，');
  console.log('   覆盖后需要参照新版结构手动合并，请勿在未备份的情况下直接升级。');
  console.log('');
}

/** 生成语言内不重复的永久链接 */
function createPermalink(used) {
  let code = randomPermalink();
  while (used.has(code)) {
    code = randomPermalink();
  }
  used.add(code);
  return code;
}

function main() {
  const contentDir = path.join(process.cwd(), 'src', 'content');
  const files = collectMarkdownFiles(contentDir);

  console.log('🔍 开始检查和更新frontmatter...\n');

  if (files.length === 0) {
    console.log('未找到 markdown 文件');
    return;
  }

  const parsed = files.map((file) => {
    const { data } = parseFrontmatter(fs.readFileSync(file, 'utf8'));
    return { file, data, lang: getLangOfPath(file) };
  });

  // 先收集已有永久链接，保证新生成的在同语言内不重复
  const used = new Map();
  const usedOf = (lang) => {
    if (!used.has(lang)) used.set(lang, new Set());
    return used.get(lang);
  };

  for (const { data, lang } of parsed) {
    const permalink = data.permalink ? String(data.permalink).trim() : '';
    if (permalink) usedOf(lang).add(permalink);
  }

  const progress = { processed: 0, total: files.length };
  let updatedCount = 0;

  for (const { file, data, lang } of parsed) {
    const permalink = data.permalink
      ? String(data.permalink).trim()
      : createPermalink(usedOf(lang));

    // 缺少 layout / permalink / date 时补齐，已有的保持不变
    if (updateFrontmatter(file, { layout: 'blog', permalink })) {
      updatedCount++;
    }

    progress.processed++;
    showProgress(progress.processed, progress.total, '📄 正在处理内容');
  }

  process.stdout.write('\n');
  console.log(`✅ 共更新了 ${updatedCount} 个文件`);

  if (updatedCount > 0) {
    console.log('\n🔄 注意：已更新frontmatter文件。请重新启动开发服务器以应用更改。');
  }
}

if (import.meta.url === new URL(process.argv[1], import.meta.url).href) {
  main();
}

export default function autoUpdateFrontmatter() {
  return {
    name: 'auto-update-frontmatter',
    hooks: {
      'astro:config:setup': async () => {
        console.log('✨ 自动更新frontmatter...');
        try {
          main();
          console.log('🎉 frontmatter更新完成');
        } catch (error) {
          console.error(`❌ 更新frontmatter失败: ${error.message}`);
          throw error;
        }
      },
      'astro:server:start': async () => {
        console.log('🔍 检查主题版本更新...');
        try {
          await checkThemeUpdate();
        } catch (error) {
          console.error(`❌ 检查主题更新失败: ${error.message}`);
        }
      },
    },
  };
}