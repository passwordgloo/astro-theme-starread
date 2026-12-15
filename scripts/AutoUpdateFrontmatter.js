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

const userFiles = [
  { src: 'starread.config.ts', dest: 'starread.config.ts', type: 'config' },
  { src: 'astro.config.mjs', dest: 'astro.config.mjs', type: 'config' },
  { src: 'tsconfig.json', dest: 'tsconfig.json', type: 'config' },
  { src: 'README.md', dest: 'README.md', type: 'doc' },
  { src: 'LICENSE', dest: 'LICENSE', type: 'doc' },
];

function getInstalledVersion(currentDir) {
  const nodeModulesPath = path.join(currentDir, 'node_modules', 'astro-theme-starread', 'package.json');
  if (fs.existsSync(nodeModulesPath)) {
    return JSON.parse(fs.readFileSync(nodeModulesPath, 'utf-8')).version;
  }
  return null;
}

function getPackageJsonVersion(currentDir) {
  const pkgJson = JSON.parse(fs.readFileSync(path.join(currentDir, 'package.json'), 'utf-8'));
  return pkgJson.dependencies?.['astro-theme-starread'] || null;
}

function mergeConfig(newConfig, oldConfig) {
  try {
    const newMatch = newConfig.match(/export const themeConfig: StarreadThemeConfig = ({[\s\S]*});/);
    const oldMatch = oldConfig.match(/export const themeConfig: StarreadThemeConfig = ({[\s\S]*});/);

    if (newMatch && oldMatch) {
      const newConfigObj = eval(`(${newMatch[1]})`);
      const oldConfigObj = eval(`(${oldMatch[1]})`);

      const merged = deepMerge(newConfigObj, oldConfigObj);

      const mergedConfig = `export const themeConfig: StarreadThemeConfig = ${JSON.stringify(merged, null, 2)};`;
      return newConfig.replace(newMatch[0], mergedConfig);
    }
  } catch (e) {
    console.error('\x1b[31m警告：无法自动合并配置，将保留用户配置\x1b[0m');
  }

  return oldConfig;
}

function deepMerge(target, source) {
  const result = { ...target };
  
  for (const key of Object.keys(source)) {
    if (key in result && typeof result[key] === 'object' && typeof source[key] === 'object' && !Array.isArray(result[key])) {
      result[key] = deepMerge(result[key], source[key]);
    } else {
      result[key] = source[key];
    }
  }
  
  return result;
}

async function checkThemeUpdate() {
  const currentDir = process.cwd();
  
  if (!fs.existsSync(path.join(currentDir, 'package.json'))) {
    return;
  }

  const pkgJsonVersion = getPackageJsonVersion(currentDir);
  if (!pkgJsonVersion) {
    return;
  }

  const themeVersion = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf-8')).version;
  const installedVersion = getInstalledVersion(currentDir);

  if (installedVersion === themeVersion) {
    return;
  }

  console.log('');
  console.log('\x1b[33m⚠️  检测到主题版本更新！\x1b[0m');
  console.log(`   当前安装：${installedVersion || '未安装'} → 可用：${themeVersion}`);
  console.log('');
  console.log('\x1b[34m📝 正在更新配置文件...\x1b[0m');

  for (const file of userFiles) {
    const srcPath = path.join(packageDir, file.src);
    const destPath = path.join(currentDir, file.dest);

    if (fs.existsSync(destPath)) {
      const destContent = fs.readFileSync(destPath, 'utf-8');
      const srcContent = fs.readFileSync(srcPath, 'utf-8');

      if (file.type === 'config') {
        const updatedContent = mergeConfig(srcContent, destContent);
        if (updatedContent !== destContent) {
          fs.writeFileSync(destPath, updatedContent);
          console.log(`\x1b[32m✅ 更新配置文件：${file.dest}\x1b[0m`);
        } else {
          console.log(`\x1b[36mℹ️  配置文件已是最新：${file.dest}\x1b[0m`);
        }
      } else {
        if (srcContent !== destContent) {
          fs.writeFileSync(destPath, srcContent);
          console.log(`\x1b[32m✅ 更新文件：${file.dest}\x1b[0m`);
        } else {
          console.log(`\x1b[36mℹ️  文件已是最新：${file.dest}\x1b[0m`);
        }
      }
    } else {
      fs.copyFileSync(srcPath, destPath);
      console.log(`\x1b[32m✅ 创建文件：${file.dest}\x1b[0m`);
    }
  }

  console.log('');
  console.log('\x1b[32m🎉 配置文件更新完成！\x1b[0m');
  console.log('\x1b[35m提示：\x1b[0m');
  console.log('   如果配置结构有变化，请检查 starread.config.ts 并根据新结构调整你的配置');
  console.log('   运行 pnpm install 确保依赖已更新');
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