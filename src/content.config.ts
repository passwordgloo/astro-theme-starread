import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * 侧边栏目录节点（post 版式在 frontmatter 中指定）
 */
interface SidebarNode {
  text: string;
  link?: string;
  items?: SidebarNode[];
}

const sidebarItem: z.ZodType<SidebarNode> = z.lazy(() =>
  z.object({
    text: z.string(),
    link: z.string().optional(),
    items: z.array(sidebarItem).optional(),
  })
);

/**
 * 全部内容共用的 frontmatter 结构
 *
 * 版式由 `layout` 决定，而不是由目录决定：
 * - blog：单篇文章（名称可在 starread.config.ts 的 collections.layouts 中改名）
 * - doc：文档合集，左侧目录由文件结构自动生成
 * - post：文章合集，左侧目录由 frontmatter 的 sidebar 指定
 * - page：空白版式，完全由用户自定义页面
 */
const contentSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  date: z.coerce.date().optional(),
  updated: z.coerce.date().optional(),
  categories: z.array(z.string()).optional(),
  cover: z.string().optional(),
  tags: z.array(z.string()).optional(),
  lang: z.string().optional(),

  /** 是否发布，false 时不会生成页面（默认发布） */
  published: z.boolean().optional(),

  /** 版式种类，取值由 collections.layouts 映射，缺省按单篇文章处理 */
  layout: z.string().default('blog'),

  /** 永久链接，缺省由构建脚本写入随机短码 */
  permalink: z.string().optional(),

  /** 跨语言互链键，缺省为去掉语言前缀的路径 */
  translationKey: z.string().optional(),

  /** 侧边栏排序权重（数字越小越靠前，优先于标题排序） */
  order: z.coerce.number().optional(),

  /** 轮播排序权重：写了才会出现在首页轮播，数字越大越靠后 */
  swiper: z.coerce.number().optional(),

  /** post 版式：该文章专属的左侧边栏目录 */
  sidebar: z.array(sidebarItem).optional(),
});

/** 单集合承载全部内容，目录只用于组织文件 */
export const collections = {
  content: defineCollection({
    loader: glob({ base: './src/content', pattern: '**/*.{md,mdx}' }),
    schema: contentSchema,
  }),
};
