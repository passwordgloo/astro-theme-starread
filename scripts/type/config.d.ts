/**
 * Starread Theme Configuration Interface
 *
 * 星阅主题配置接口
 *
 * 配置组织参照 VuePress / Plume 的「主题配置 + 语言环境」双段式结构：
 *
 * 1. 全局设置：语言、Logo、Hero、侧边栏、小部件、动态效果、Markdown、搜索
 * 2. `locales`：按语言路径聚合该语言的「站点信息 + 主题文案 + 导航栏」，
 *    一个语言只写一处，避免站点信息与主题文案分裂到两个字段里
 *
 * @see {@link https://theme-plume.vuejs.press/config/intro/} Plume 配置结构参考
 * @see {@link https://theme-plume.vuejs.press/guide/locales/} Plume 多语言配置参考
 */

/**
 * Navigation item
 *
 * 导航菜单项
 *
 * 使用扁平结构 + `indent` 描述层级，便于在配置文件里按多级列表书写：
 * - indent: 0 = 一级菜单（顶级导航）
 * - indent: 1 = 二级菜单
 * - indent: 2 = 三级菜单
 *
 * 没有 `href` 时为父菜单（用于展开子菜单），有 `href` 时为可点击链接。
 */
export interface NavItem {
  /** 图标名称（@lucide/astro 图标名，如 'Home'）或 unicode 字符 */
  icon?: string;
  /** 菜单显示名称 */
  name: string;
  /** 链接地址；缺省表示这是一组父级菜单 */
  href?: string;
  /** 缩进层级，0=一级菜单，1=二级菜单，2=三级菜单 */
  indent?: number;
}

/**
 * Sidebar widget text labels
 *
 * 侧边栏小部件标题文案
 */
export interface SidebarLabels {
  progress?: string;
  author?: string;
  ad?: string;
  tagcloud?: string;
  statistic?: string;
  toc?: string;
  /** 文档集合左侧边栏标题 */
  docNav?: string;
}

/**
 * Search component texts
 *
 * 搜索组件文案
 */
export interface SearchTexts {
  placeholder?: string;
  noResults?: string;
  loading?: string;
  initialTip?: string;
  clear?: string;
  viewDetails?: string;
  /** 结果计数的单位文案，如 '个结果' */
  results?: string;
  /** 本地搜索提供方标签 */
  localProvider?: string;
  /** Algolia 提供方标签 */
  algoliaProvider?: string;
  shortcuts?: {
    open?: string;
    browse?: string;
    select?: string;
    close?: string;
  };
}

/**
 * Widget texts
 *
 * 小部件文案
 */
export interface WidgetTexts {
  author?: {
    name?: string;
    description?: string;
  };
  ad?: {
    title?: string;
    description?: string;
    buttonText?: string;
  };
  categories?: Array<{
    name: string;
    title: string;
  }>;
  carousel?: {
    title?: string;
  };
  banner?: {
    title?: string;
    tags?: string[];
  };
}

/**
 * Locale configuration
 *
 * 语言环境配置
 *
 * 一个语言路径（如 '/'、'/en/'）对应一份完整配置，
 * 同时包含站点级信息与主题级文案，避免分散在两处维护。
 */
export interface LocaleConfig {
  /** 语言代码（BCP47 格式），如 'zh-CN' */
  lang?: string;
  /** 语言选择器中显示的名称 */
  selectLanguageName?: string;
  /** 语言国旗 / 图标 */
  flag?: string;
  /** 随机文章按钮的无障碍标签文案 */
  randomArticle?: string;
  /** 站点标题 */
  title?: string;
  /** 站点描述 */
  description?: string;
  /** 页脚 */
  footer?: {
    text?: string;
  };
  /** 该语言的导航栏，缺省回退到全局 navbar */
  navbar?: NavItem[];
  /** 侧边栏小部件标题 */
  sidebar?: SidebarLabels;
  /** 搜索文案 */
  search?: SearchTexts;
  /** 小部件文案 */
  widget?: WidgetTexts;
}

/**
 * Logo configuration
 *
 * Logo 配置
 */
export interface LogoConfig {
  /** 浅色模式 Logo 图片 URL */
  image: string;
  /** 深色模式 Logo 图片 URL */
  darkImage: string;
  /** Logo 文字（无图片时使用） */
  text: string;
  /** Logo 替代文本 */
  alt: string;
}

/**
 * Hero section configuration
 *
 * Hero 区域配置（首页全屏展示区域）
 */
export interface HeroConfig {
  /** 是否显示 Hero 区域 */
  enabled?: boolean;
  /** 导航栏是否透明 */
  navbarTransparent?: boolean;
  /** 背景图片 URL */
  backgroundImage?: string;
  title?: {
    /** 显示模式：text 自定义文字，jinrishici 自动加载每日诗词 */
    mode?: 'text' | 'jinrishici';
    /** 自定义文字内容 */
    content?: string;
  };
  effect?: {
    gradient?: {
      /** 是否启用渐变效果 */
      enabled?: boolean;
      /** 渐变颜色数组 */
      colors?: string[];
    };
    typing?: {
      /** 是否启用打字动画 */
      enabled?: boolean;
      /** 是否重复播放 */
      repeat?: boolean;
      /** 是否显示光标 */
      cursor?: boolean;
      /** 光标样式：line 竖线，block 方块 */
      cursorStyle?: 'line' | 'block';
    };
  };
}

/**
 * Markdown syntax extension switches
 *
 * Markdown 语法扩展开关
 *
 * 每个字段对应 scripts/markdown/ 下的一个 mdast 插件，
 * 新增语法时在此追加开关，并在 gfmSyntax.js 的 SYNTAX_EXTENSIONS 注册。
 *
 * @see {@link https://theme-plume.vuejs.press/config/markdown} Plume Markdown 配置参考
 */
export interface MarkdownConfig {
  /** GFM 警告框：> [!note] / [!tip] / [!important] / [!warning] / [!caution] */
  alert?: boolean;
}

/**
 * Search configuration
 *
 * 搜索配置
 *
 * 只使用一种搜索提供方，避免「联网检测 + 双份数据」造成的资源浪费：
 * - local：构建期生成的本地分片索引（FlexSearch，默认）
 * - algolia：远程 Algolia 索引（需配置 PUBLIC_ALGOLIA_* 环境变量）
 */
export interface SearchConfig {
  /** 搜索提供方，默认 local */
  provider?: 'local' | 'algolia';
  /** 每页结果数，默认 10 */
  pageSize?: number;
}

/**
 * Layout name configuration
 *
 * 版式名称配置
 *
 * 版式由文章 frontmatter 的 `layout` 字段决定，这里的名称可自由修改，
 * 便于见名知义（例如把单篇文章版式 blog 改为 article）：
 * - blog：单篇文章
 * - doc：文档合集，左侧目录由文件结构自动生成
 * - post：文章合集，左侧目录由 frontmatter 的 sidebar 指定
 * - page：空白版式，用户自定义页面
 */
export interface LayoutNameConfig {
  /** 单篇文章版式名，默认 'blog' */
  blog?: string;
  /** 自动目录合集版式名，默认 'doc' */
  doc?: string;
  /** 自定义目录合集版式名，默认 'post' */
  post?: string;
  /** 空白页面版式名，默认 'page' */
  page?: string;
}

/**
 * Content collections configuration
 *
 * 内容集合配置
 */
export interface CollectionsConfig {
  /** 版式名称映射（frontmatter 的 layout 取值） */
  layouts?: LayoutNameConfig;
}

/**
 * Multi-language configuration
 *
 * 多语言配置
 *
 * 关闭后导航栏不再显示语言切换入口，站点只使用默认语言渲染。
 */
export interface MultiLanguageConfig {
  /** 是否启用多语言，默认 true */
  enabled?: boolean;
}

/**
 * Date display configuration
 *
 * 日期展示配置
 *
 * 当年日期默认省略年份（2025-12-22 → 12-22），避免列表里重复出现同样的年份。
 */
export interface DateConfig {
  /**
   * 是否使用相对时间（如「3 天前」）
   *
   * 静态站点无法在构建期得知访问时间，因此由浏览器在加载后按
   * `<time datetime="...">` 里的时间戳重新计算并替换文本，构建期先输出绝对日期兜底。
   *
   * @default false
   */
  relative?: boolean;
}

/**
 * Random article entry configuration
 *
 * 随机文章入口配置
 *
 * 随机跳转会限定在当前语言内，避免切换到其他语言的页面。
 */
export interface RandomArticleConfig {
  /** 是否在导航栏显示随机文章按钮 */
  enabled?: boolean;
  /**
   * 是否按「发布时间 / 修改时间」加权随机，默认 true
   *
   * 越新的文章被抽中的概率越高；关闭后为等概率随机。
   */
  weightByRecency?: boolean;
}

/**
 * Widget configuration
 *
 * 小部件配置
 */
export interface WidgetConfig {
  /** 最新文章组件配置 */
  LatestArticle: {
    /** 布局类型：horizontal 水平布局（宽屏横版 / 窄屏竖版卡片），vertical 垂直布局 */
    layout: 'horizontal' | 'vertical';
    /** 默认最大加载数量 */
    defaultLimit: number;
    /** 每页条数（数字分页） */
    pageSize: number;
    /** 分栏数 */
    columns: number;
    /** 默认封面图片宽高比 */
    defaultAspectRatio: string;
    /** 横版封面高度 */
    horizontalHeight: string;
    /** @deprecated 已改为数字分页，保留字段仅为兼容旧配置 */
    type?: 'button' | 'auto';
    /** @deprecated 已改为数字分页，保留字段仅为兼容旧配置 */
    initialLoad?: number;
    /** @deprecated 已改为数字分页，保留字段仅为兼容旧配置 */
    loadMore?: number;
  };

  /** 作者信息配置 */
  author: {
    /** 头像图片 URL */
    avatar: string;
    /** 社交平台链接 */
    social: Record<string, string>;
  };

  /** 广告配置 */
  ad: {
    /** 广告链接地址 */
    link: string;
  };

  /** 分类配置 */
  categories: Array<{
    /** 分类标识（用于 URL 路径） */
    name: string;
  }>;

  /** 轮播图配置 */
  carousel: {
    /** 布局方向：horizontal 水平，vertical 垂直 */
    layout: 'horizontal' | 'vertical';
  };

  /** 横幅配置 */
  banner: {
    /** 背景图片 URL */
    backgroundImage: string;
  };
}

/**
 * Dynamic effect configuration
 *
 * 动态效果配置
 */
export interface DynamicEffectConfig {
  /** 是否在文章页面顶部显示波浪动画效果 */
  postTopWave?: boolean;
}

/**
 * Sidebar configuration
 *
 * 侧边栏组件显示控制配置
 */
export interface SidebarConfig {
  /** 首页右侧边栏 */
  home: {
    /** 是否显示字数统计进度条 */
    progress: boolean;
    /** 是否显示统计小部件 */
    statsWidget: boolean;
    /** 是否显示作者信息卡片 */
    authorWidget: boolean;
    /** 是否显示广告小部件 */
    adWidget: boolean;
    /** 是否显示标签云 */
    tag: boolean;
    /** 是否显示推荐文章 */
    recommendedArticles: boolean;
    /** 是否显示站点统计 */
    statistic: boolean;
  };
  /** 文章页右侧边栏 */
  article: {
    /** 是否显示作者信息卡片 */
    authorWidget: boolean;
    /** 是否显示标签云 */
    tag: boolean;
    /** 是否显示文章目录 */
    toc: boolean;
  };
  /** doc / post 集合页右侧边栏 */
  collection: {
    /** 是否显示作者信息卡片 */
    authorWidget: boolean;
    /** 是否显示文章目录 */
    toc: boolean;
  };
}

/**
 * Theme configuration
 *
 * 主题配置
 */
export interface StarreadThemeConfig {
  /**
   * 默认语言代码
   *
   * @default 'zh'
   */
  lang?: string;

  /** 站点图标 URL */
  favicon: string;

  /** 默认封面图片 URL */
  defaultCover: string;

  /** 站点建立日期（用于统计建站天数） */
  foundedDate?: string;

  /** 登录页面 URL */
  loginUrl?: string;

  /** Logo 配置 */
  logo: LogoConfig;

  /** Hero 区域配置 */
  hero?: HeroConfig;

  /** 默认导航栏；各语言可在 locales 中覆盖 */
  navbar: NavItem[];

  /** 侧边栏组件显示控制 */
  sidebar: SidebarConfig;

  /** 小部件配置 */
  widget: WidgetConfig;

  /** 动态效果配置 */
  dynamicEffect?: DynamicEffectConfig;

  /** Markdown 语法扩展开关 */
  markdown?: MarkdownConfig;

  /** 搜索配置 */
  search?: SearchConfig;

  /** 内容集合配置（版式名称映射） */
  collections?: CollectionsConfig;

  /** 随机文章入口配置 */
  randomArticle?: RandomArticleConfig;

  /** 多语言开关 */
  multiLanguage?: MultiLanguageConfig;

  /** 日期展示配置 */
  date?: DateConfig;

  /**
   * 语言环境配置
   *
   * Key 格式：'/' 表示默认语言，'/en/' 表示英语，以此类推。
   * 每个 Key 同时包含站点信息与主题文案。
   */
  locales: Record<string, LocaleConfig>;
}


