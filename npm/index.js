#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import readline from "node:readline";
import { spawn } from "node:child_process";

const require = createRequire(import.meta.url);

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const RESET = "\x1b[0m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const RED = "\x1b[31m";
const MAGENTA = "\x1b[35m";
const DIM = "\x1b[2m";
const BOLD = "\x1b[1m";

// 绿色菱形作为每个问题的前缀
const Q = `${GREEN}◆${RESET}`;

async function printBanner() {
  console.log(`\x1b[36m
███████╗████████╗ █████╗  ██████╗      ██████╗ ███████╗ █████╗ ██████╗ 
██╔════╝╚══██╔══╝██╔══██╗ ██╔══██╗     ██╔══██╗██╔════╝██╔══██╗██╔══██╗ 
███████╗   ██║   ███████║ ██████╔╝     ██████╔╝█████╗  ███████║██║  ██║
╚════██║   ██║   ██╔══██║ ██╔══██╗     ██╔══██╗██╔══╝  ██╔══██║██║  ██║
███████║   ██║   ██║  ██║ ██║  ██║     ██║  ██║███████╗██║  ██║██████╔╝    
╚══════╝   ╚═╝   ╚═╝  ╚═╝ ╚═╝  ╚═╝     ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═════╝
\x1b[0m`);
}

let rl = null;
function getRl() {
  if (!rl) rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return rl;
}
const ask = (q) => new Promise((res) => getRl().question(q, (a) => res(a)));
function closeRl() {
  if (rl) {
    rl.close();
    rl = null;
  }
}

/** 打印「问题 + 答案」，答案缩进两格，与参考图一致 */
function qa(question, answer) {
  console.log(`${Q} ${question}`);
  console.log(`  ${answer}`);
}

function copyRecursive(src, dest, mode = "overwrite") {
  const stats = fs.statSync(src);
  if (stats.isDirectory()) {
    if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
    for (const file of fs.readdirSync(src)) {
      if (file === "node_modules" || file === ".git") continue;
      copyRecursive(path.join(src, file), path.join(dest, file), mode);
    }
  } else {
    if (fs.existsSync(dest)) {
      if (mode === "skip") return;
    } else {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
    }
    fs.copyFileSync(src, dest);
  }
}

const userFiles = [
  'astro.config.mjs',
  'starread.config.ts',
  'package.json',
  'tsconfig.json',
  'README.md',
  'LICENSE',
  'public',
  'src/content'
];

function copyUserFiles(srcDir, destDir, mode = "overwrite") {
  userFiles.forEach((name) => {
    const srcPath = path.join(srcDir, name);
    const destPath = path.join(destDir, name);
    if (fs.existsSync(srcPath)) {
      process.stdout.write(`  ${DIM}·${RESET} ${name}\n`);
      copyRecursive(srcPath, destPath, mode);
    }
  });
}

function resolveTemplateDir() {
  try {
    const pkgJsonPath = require.resolve("astro-theme-starread/package.json");
    return path.dirname(pkgJsonPath);
  } catch (err) {
    console.error("❌ 无法找到 `astro-theme-starread` 包。");
    console.error("   如果你的包开启了 exports 限制，请在 astro-theme-starread/package.json 中添加：");
    console.error(`
"exports": {
  "./package.json": "./package.json"
}
    `);
    console.error("错误详情:", err.message);
    process.exit(1);
  }
}

/**
 * 单选列表（仿 vuepress-theme-plume）
 *
 * 先打印 `◆ 问题`，再列出选项，选中项用绿色 ❯ 高亮；
 * 确认后清掉所有选项行，只留下缩进的答案，保持终端输出干净。
 */
function select(question, options, defaultIndex = 0) {
  return new Promise((resolve) => {
    console.log(`${Q} ${question}`);

    if (!process.stdin.isTTY) {
      const answer = options[defaultIndex] || "";
      console.log(`  ${answer}`);
      resolve(answer);
      return;
    }

    const rlInstance = getRl();
    readline.emitKeypressEvents(process.stdin, rlInstance);
    process.stdin.setRawMode(true);

    let selected = defaultIndex;
    const total = options.length;

    const render = () => {
      for (let i = 0; i < total; i++) {
        readline.cursorTo(process.stdout, 0);
        readline.clearLine(process.stdout, 0);
        process.stdout.write(
          i === selected ? `  ${BOLD}${GREEN}❯ ${options[i]}${RESET}` : `  ${options[i]}`
        );
        if (i < total - 1) process.stdout.write("\n");
      }
    };

    // 从最后一行选项回到第一行选项处，便于重绘
    const toTop = () => readline.moveCursor(process.stdout, 0, -(total - 1));

    const cleanup = () => {
      process.stdin.setRawMode(false);
      process.stdin.removeListener("keypress", onKeypress);
    };

    const onKeypress = (chunk, key) => {
      if (!key) return;
      if (key.name === "return") {
        // 清空所有选项行，回到第一行，输出答案
        toTop();
        for (let i = 0; i < total; i++) {
          readline.cursorTo(process.stdout, 0);
          readline.clearLine(process.stdout, 0);
          if (i < total - 1) process.stdout.write("\n");
        }
        toTop();
        console.log(`  ${GREEN}${options[selected]}${RESET}`);
        cleanup();
        resolve(options[selected]);
        return;
      }
      if (key.name === "up") {
        selected = Math.max(0, selected - 1);
        toTop();
        render();
        return;
      }
      if (key.name === "down") {
        selected = Math.min(total - 1, selected + 1);
        toTop();
        render();
        return;
      }
      if (key.ctrl && key.name === "c") {
        cleanup();
        closeRl();
        process.exit(0);
      }
    };

    process.stdin.on("keypress", onKeypress);
    render();
  });
}

/** 显示旋转加载动画，任务完成后换成 ✓；用 spawn 异步执行以免动画卡住 */
function withSpinner(label, task) {
  return new Promise((resolve, reject) => {
    const frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
    let i = 0;
    process.stdout.write(`  ${MAGENTA}⠋${RESET} ${label}..`);
    const timer = setInterval(() => {
      i = (i + 1) % frames.length;
      readline.cursorTo(process.stdout, 2);
      process.stdout.write(`${MAGENTA}${frames[i]}${RESET} ${label}..`);
    }, 80);
    const finish = () => {
      clearInterval(timer);
      readline.cursorTo(process.stdout, 0);
      readline.clearLine(process.stdout, 0);
    };
    task()
      .then((r) => { finish(); process.stdout.write(`  ${GREEN}✓${RESET} ${label}\n`); resolve(r); })
      .catch((e) => { finish(); reject(e); });
  });
}

function runInstall(pm, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(pm, ["install"], { cwd, stdio: ["ignore", "pipe", "pipe"], shell: true });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(out.trim() || `exit ${code}`))
    );
  });
}

(async function main() {
  await printBanner();
  console.log();
  console.log(`欢迎使用 ${BOLD}StarRead${RESET} 主题安装向导！`);
  console.log();

  const targetDirInput = process.argv[2] || "my-blog";
  const targetPath = path.resolve(process.cwd(), targetDirInput);
  const templateDir = resolveTemplateDir();

  qa("目标目录:", targetDirInput);

  let copyMode = "overwrite";
  if (fs.existsSync(targetPath) && fs.readdirSync(targetPath).length > 0) {
    const choice = await select(`目录 "${targetDirInput}" 已存在，如何处理？`, [
      "覆盖",
      "跳过已有文件",
      "取消",
    ]);
    if (choice === "取消") {
      console.log(`  ${YELLOW}已取消${RESET}`);
      closeRl();
      process.exit(0);
    }
    copyMode = choice === "覆盖" ? "overwrite" : "skip";
  } else if (!fs.existsSync(targetPath)) {
    fs.mkdirSync(targetPath, { recursive: true });
  }

  console.log();
  console.log(`${Q} 正在创建项目...`);
  copyUserFiles(templateDir, targetPath, copyMode);
  console.log(`  ${GREEN}✓ 所有文件已复制到你的项目目录${RESET}`);
  console.log();

  if ((await select("是否安装依赖?", ["Yes", "No"])) === "No") {
    console.log();
    console.log(`  ${YELLOW}稍后可手动运行：${RESET}`);
    console.log(`  cd ${targetDirInput}`);
    console.log(`  npm install 或 pnpm install / yarn install`);
    console.log();
    closeRl();
    process.exit(0);
  }

  const pm = await select("请选择包管理器", ["npm", "pnpm", "yarn", "cnpm"], 1);
  console.log();

  try {
    await withSpinner("安装依赖", () => runInstall(pm, targetPath));
    console.log();
    console.log(`  ${GREEN}🎉 初始化完成！${RESET}`);
    console.log(`  下一步：`);
    console.log(`  cd ${targetDirInput}`);
    console.log(`  ${pm} run dev 🚀`);
    console.log();
  } catch (err) {
    console.log(`  ${RED}依赖安装失败：${err.message}${RESET}`);
    console.log(`  请手动运行：cd ${targetDirInput} && ${pm} install`);
  } finally {
    closeRl();
  }
})();