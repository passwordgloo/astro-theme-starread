/**
 * `.astro` 单文件组件的模块声明
 *
 * Astro 官方的 `astro/client` 里没有 `*.astro` 的通配声明，因此在 `.ts`
 * 汇总文件里导出组件时会提示「找不到模块的类型声明」。这里补上通配声明，
 * 让集中式出口 `src/index.ts` 能正确推导出组件类型。
 */
declare module '*.astro' {
  import type { AstroComponentFactory } from 'astro/runtime/server/index.js';

  const component: AstroComponentFactory;
  export default component;
}
