/**
 * Starread Theme Configuration
 *
 * 星阅主题配置文件
 *
 * 结构说明：
 * 1. 全局设置（语言、Logo、Hero、侧边栏、小部件、Markdown、搜索、集合）
 * 2. locales：按语言聚合「站点信息 + 主题文案 + 导航栏」，一种语言只写一处
 */
import type { StarreadThemeConfig } from './scripts/type/config';

export const themeConfig: StarreadThemeConfig = {
  /**
   * ====================
   * 全局设置
   * ====================
   */

  /**
   * 默认语言代码
   *
   * @default 'zh'
   */
  lang: 'zh',

  /** 站点图标 URL */
  favicon: '/favicon.png',

  /** 默认封面图片 URL */
  defaultCover: '/defaultCover.jpg',

  /** 站点建立日期（用于统计建站天数） */
  foundedDate: '2025-10-01',

  /** 登录页面 URL */
  loginUrl: '/config',

  /**
   * Logo 配置
   */
  logo: {
    image: '/logo.svg',
    darkImage: '/logo-dark.svg',
    text: '星阅主题',
    alt: '星阅主题 Logo',
  },

  /**
   * Hero 区域配置
   */
  hero: {
    enabled: true,
    backgroundImage: '/cover/2f0bcf8fe63c00af.avif',
    title: {
      mode: 'jinrishici',
      content: 'Starread',
    },
    effect: {
      gradient: {
        enabled: false,
        colors: ['#6366f1', '#f59e0b'],
      },
      typing: {
        enabled: true,
        repeat: true,
        cursor: true,
        cursorStyle: 'line',
      },
    },
  },

  /**
   * ====================
   * 导航栏（默认语言）
   * ====================
   *
   * 使用 Markdown 多级列表方式配置导航菜单：
   * - indent: 0 = 一级菜单（顶级导航）
   * - indent: 1 = 二级菜单（子菜单分组）
   * - indent: 2 = 三级菜单（可点击的链接）
   *
   * 图标支持 @lucide/astro 图标名或 unicode 字符
   * 示例：icon: 'Home' 或 icon: '🏠'
   *
   * 当没有 href 时为父菜单（展开子菜单），有 href 时为可点击的链接。
   * 其他语言的导航栏写在下方 locales 对应语言中。
   */

  navbar: [
    { icon: 'Home', name: '主页', href: '/', indent: 0 },
    { icon: 'Database', name: '软件资源', indent: 0 },
    { icon: 'Database', name: 'Windows工具', href: '#', indent: 1 },
    { icon: 'Database', name: 'Mac工具', href: '#', indent: 1 },
    { icon: 'Database', name: 'Linux工具', href: '#', indent: 1 },
    { icon: 'Database', name: '移动工具', href: '#', indent: 1 },
    { icon: 'Book', name: '教程指南', indent: 0 },
    { icon: 'Code', name: '前端开发', href: '#', indent: 1 },
    { icon: 'Server', name: '后端开发', href: '#', indent: 1 },
    { icon: 'HelpCircle', name: '效率工具', href: '#', indent: 1 },
    { icon: 'Code', name: '实用脚本', href: '#', indent: 1 },
    { icon: 'Code', name: '代码编程', href: '#', indent: 0 },
    { icon: 'Lock', name: '汇编逆向', href: '#', indent: 0 },
  ],

  /**
   * ====================
   * 侧边栏配置
   * ====================
   */
  sidebar: {
    home: {
      progress: true,
      statsWidget: true,
      authorWidget: true,
      adWidget: true,
      tag: true,
      recommendedArticles: true,
      statistic: true,
    },
    article: {
      authorWidget: true,
      tag: true,
      toc: true,
    },
    collection: {
      authorWidget: true,
      toc: true,
    },
  },

  /**
   * ====================
   * 小部件配置
   * ====================
   */
  widget: {
    /** 最新文章组件配置 */
    LatestArticle: {
      layout: 'horizontal',
      defaultLimit: 20,
      pageSize: 6,
      columns: 2,
      defaultAspectRatio: '16:9',
      horizontalHeight: '96px',
    },

    /** 作者信息配置 */
    author: {
      avatar: 'https://picsum.photos/40/40?random=4',
      social: {
        bilibili: 'XXXXXX',
        qq: 'XXXXXXX',
      },
    },

    /** 广告配置 */
    ad: {
      link: 'https://example.com',
    },

    /** 分类配置 */
    categories: [{ name: '主题介绍' }, { name: '帮助文档' }],

    /** 轮播图配置 */
    carousel: {
      layout: 'vertical',
    },

    /** 横幅配置 */
    banner: {
      backgroundImage: 'https://picsum.photos/1200/300',
    },
  },

  /**
   * ====================
   * 动态效果
   * ====================
   */
  dynamicEffect: {
    postTopWave: true,
  },

  /**
   * ====================
   * Markdown 语法扩展
   * ====================
   *
   * 每个开关对应 scripts/markdown/ 下的一个 mdast 插件，
   * 后续新增语法在此追加开关即可。
   *
   * 警告框语法（写在 Markdown 引用块首行）：
   *   > [!note]      备注
   *   > [!tip]       提示
   *   > [!important] 重要
   *   > [!warning]   警告
   *   > [!caution]   注意
   */
  markdown: {
    alert: true,
  },

  /**
   * ====================
   * 搜索配置
   * ====================
   *
   * local：使用构建期生成的本地分片索引（FlexSearch），按语言懒加载
   * algolia：使用远程 Algolia 索引，需配置 PUBLIC_ALGOLIA_* 环境变量
   */
  search: {
    provider: 'local',
    pageSize: 10,
  },

  /**
   * ====================
   * 内容集合（版式）
   * ====================
   *
   * 版式由文章 frontmatter 的 `layout` 决定，目录只用于组织文件：
   * - blog：单篇文章
   * - doc：文档合集，左侧目录由文件结构自动生成
   * - post：文章合集，左侧目录由 frontmatter 的 sidebar 指定
   * - page：空白版式，用户自定义页面
   *
   * 这里的名称可以改：例如把 blog 改成 article，文章里写 `layout: article` 即可。
   */
  collections: {
    layouts: {
      blog: 'blog',
      doc: 'doc',
      post: 'post',
      page: 'page',
    },
  },

  /** 导航栏随机文章入口（限定当前语言内跳转） */
  randomArticle: {
    enabled: true,
    /** 按发布时间与修改时间加权，越新的文章越容易被抽中 */
    weightByRecency: true,
  },

  /**
   * 多语言开关
   *
   * 关闭后不再显示语言切换入口，站点只使用默认语言（lang）渲染。
   * 关掉时可以把下方 locales 里其他语言的配置整段删除，配置文件更干净。
   */
  multiLanguage: {
    enabled: true,
  },

  /**
   * 日期展示
   *
   * 当年日期自动省略年份（2025-12-22 → 12-22）；
   * relative 打开后由浏览器按访问时间换算成「3 天前」这类相对时间。
   */
  date: {
    relative: true,
  },

  /**
   * ====================
   * 多语言配置
   * ====================
   *
   * Key 格式：'/' 默认语言，'/en/' 英语，以此类推。
   * 每个语言包含站点信息、导航栏、侧边栏文案、搜索文案与小部件文案。
   */
  locales: {
    '/': {
      lang: 'zh-CN',
      selectLanguageName: '简体中文',
      flag: '🇨🇳',
      randomArticle: '随机文章',
      title: '星阅主题',
      description: '基于 Astro 的现代化博客主题',
      footer: {
        text: '© 2025 风雅中华 - 阳光明媚，微笑前行',
      },
      navbar: [
        { icon: 'Home', name: '主页', href: '/', indent: 0 },
        { icon: 'Database', name: '软件资源', indent: 0 },
        { icon: 'Database', name: 'Windows工具', href: '#', indent: 1 },
        { icon: 'Database', name: 'Mac工具', href: '#', indent: 1 },
        { icon: 'Database', name: 'Linux工具', href: '#', indent: 1 },
        { icon: 'Database', name: '移动工具', href: '#', indent: 1 },
        { icon: 'Book', name: '教程指南', indent: 0 },
        { icon: 'Code', name: '前端开发', href: '#', indent: 1 },
        { icon: 'Server', name: '后端开发', href: '#', indent: 1 },
        { icon: 'HelpCircle', name: '效率工具', href: '#', indent: 1 },
        { icon: 'Code', name: '实用脚本', href: '#', indent: 1 },
        { icon: 'Code', name: '代码编程', href: '#', indent: 0 },
        { icon: 'Lock', name: '汇编逆向', href: '#', indent: 0 },
      ],
      sidebar: {
        progress: '字数统计',
        author: '作者',
        ad: '广告',
        tagcloud: '标签云',
        statistic: '站点统计',
        toc: '文章目录',
        docNav: '文档目录',
      },
      search: {
        placeholder: '搜索文档 (⌘K)',
        noResults: '没有找到与 "{query}" 相关的内容，请尝试其他关键词',
        loading: '正在搜索...',
        initialTip: '支持使用键盘进行导航，Windows用户请用Ctrl 替换 ⌘',
        clear: '清除搜索',
        viewDetails: '查看详情',
        results: '个结果',
        localProvider: '本地离线搜索',
        algoliaProvider: 'Algolia 在线搜索',
        shortcuts: {
          open: '打开搜索',
          browse: '浏览',
          select: '选择',
          close: '关闭',
        },
      },
      widget: {
        author: {
          name: '风雅中华',
          description: '阳光明媚，微笑前行',
        },
        ad: {
          title: '黑曜石博客',
          description: '支持评论弹幕、粒子动画效果、分类',
          buttonText: '了解详情',
        },
        categories: [
          { name: '主题说明', title: '主题说明' },
          { name: '帮助', title: '帮助' },
        ],
        carousel: {
          title: '轮播',
        },
        banner: {
          title: 'Star read 星阅主题',
          tags: ['基于Vite+Tailwindcss', '支持深色模式', '模块化组件'],
        },
      },
    },
    '/en/': {
      lang: 'en-US',
      selectLanguageName: 'English',
      flag: '🇺🇸',
      randomArticle: 'Random article',
      title: 'StarRead Theme',
      description: 'Modern blog theme based on Astro',
      footer: {
        text: '© 2025 StarRead - Keep smiling and moving forward',
      },
      navbar: [
        { icon: 'Home', name: 'Home', href: '/en/', indent: 0 },
        { icon: 'Database', name: 'Software', indent: 0 },
        { icon: 'Database', name: 'Windows Tools', href: '#', indent: 1 },
        { icon: 'Database', name: 'Mac Tools', href: '#', indent: 1 },
        { icon: 'Database', name: 'Linux Tools', href: '#', indent: 1 },
        { icon: 'Database', name: 'Mobile Tools', href: '#', indent: 1 },
        { icon: 'Book', name: 'Tutorials', indent: 0 },
        { icon: 'Code', name: 'Frontend', href: '#', indent: 1 },
        { icon: 'Server', name: 'Backend', href: '#', indent: 1 },
        { icon: 'HelpCircle', name: 'Productivity', href: '#', indent: 1 },
        { icon: 'Code', name: 'Scripts', href: '#', indent: 1 },
        { icon: 'Code', name: 'Coding', href: '#', indent: 0 },
        { icon: 'Lock', name: 'Reverse', href: '#', indent: 0 },
      ],
      sidebar: {
        progress: 'Word Count',
        author: 'Author',
        ad: 'Advertisement',
        tagcloud: 'Tag Cloud',
        statistic: 'Statistics',
        toc: 'Table of Contents',
        docNav: 'Contents',
      },
      search: {
        placeholder: 'Search docs (⌘K)',
        noResults: 'No results found for "{query}", try other keywords',
        loading: 'Searching...',
        initialTip: 'Keyboard navigation supported. Windows users use Ctrl instead of ⌘',
        clear: 'Clear Search',
        viewDetails: 'View Details',
        results: 'results found',
        localProvider: 'Local offline search',
        algoliaProvider: 'Algolia online search',
        shortcuts: {
          open: 'Open Search',
          browse: 'Browse',
          select: 'Select',
          close: 'Close',
        },
      },
      widget: {
        author: {
          name: 'StarRead',
          description: 'Keep smiling and moving forward',
        },
        ad: {
          title: 'Obsidian Blog',
          description: 'Supports comments, particle effects, categories',
          buttonText: 'Learn More',
        },
        categories: [
          { name: 'Theme Guide', title: 'Theme Guide' },
          { name: 'Help', title: 'Help' },
        ],
        carousel: {
          title: 'Carousel',
        },
        banner: {
          title: 'StarRead Theme',
          tags: ['Based on Vite+Tailwindcss', 'Dark Mode Support', 'Modular Components'],
        },
      },
    },
    '/ja/': {
      lang: 'ja-JP',
      selectLanguageName: '日本語',
      flag: '🇯🇵',
      randomArticle: 'ランダム記事',
      title: 'スターリードテーマ',
      description: 'Astro ベースのモダンなブログテーマ',
      footer: {
        text: '© 2025 スターリード - 前進し続ける',
      },
      navbar: [
        { icon: 'Home', name: 'ホーム', href: '/ja/', indent: 0 },
        { icon: 'Database', name: 'ソフトウェア', indent: 0 },
        { icon: 'Database', name: 'Windowsツール', href: '#', indent: 1 },
        { icon: 'Database', name: 'Macツール', href: '#', indent: 1 },
        { icon: 'Database', name: 'Linuxツール', href: '#', indent: 1 },
        { icon: 'Database', name: 'モバイルツール', href: '#', indent: 1 },
        { icon: 'Book', name: 'チュートリアル', indent: 0 },
        { icon: 'Code', name: 'フロントエンド', href: '#', indent: 1 },
        { icon: 'Server', name: 'バックエンド', href: '#', indent: 1 },
        { icon: 'HelpCircle', name: '生産性', href: '#', indent: 1 },
        { icon: 'Code', name: 'スクリプト', href: '#', indent: 1 },
        { icon: 'Code', name: 'コーディング', href: '#', indent: 0 },
        { icon: 'Lock', name: 'リバース', href: '#', indent: 0 },
      ],
      sidebar: {
        progress: '文字数',
        author: '作者',
        ad: '広告',
        tagcloud: 'タグクラウド',
        statistic: '統計',
        toc: '目次',
        docNav: 'ドキュメント目次',
      },
      search: {
        placeholder: 'ドキュメントを検索 (⌘K)',
        noResults: '"{query}" に関する結果が見つかりません。他のキーワードを試してください',
        loading: '検索中...',
        initialTip: 'キーボード操作が可能です。Windowsユーザーは ⌘ の代わりに Ctrl を使用してください',
        clear: '検索をクリア',
        viewDetails: '詳細を見る',
        results: '件の結果',
        localProvider: 'ローカル検索',
        algoliaProvider: 'Algolia 検索',
        shortcuts: {
          open: '検索を開く',
          browse: '閲覧',
          select: '選択',
          close: '閉じる',
        },
      },
      widget: {
        author: {
          name: 'StarRead',
          description: '前進し続ける',
        },
        ad: {
          title: 'オブシディアンブログ',
          description: 'コメント、パーティクル効果、カテゴリをサポート',
          buttonText: '詳細を見る',
        },
        categories: [
          { name: 'Theme Guide', title: 'テーマガイド' },
          { name: 'Help', title: 'ヘルプ' },
        ],
        carousel: {
          title: 'カルーセル',
        },
        banner: {
          title: 'スターリードテーマ',
          tags: ['Vite+Tailwindcss ベース', 'ダークモードサポート', 'モジュール式コンポーネント'],
        },
      },
    },
    '/ko/': {
      lang: 'ko-KR',
      selectLanguageName: '한국어',
      flag: '🇰🇷',
      randomArticle: '무작위 글',
      title: 'StarRead 테마',
      description: 'Astro 기반의 현대적인 블로그 테마',
      footer: {
        text: '© 2025 StarRead - 계속 나아가기',
      },
      navbar: [
        { icon: 'Home', name: '홈', href: '/ko/', indent: 0 },
        { icon: 'Database', name: '소프트웨어', indent: 0 },
        { icon: 'Database', name: 'Windows 도구', href: '#', indent: 1 },
        { icon: 'Database', name: 'Mac 도구', href: '#', indent: 1 },
        { icon: 'Database', name: 'Linux 도구', href: '#', indent: 1 },
        { icon: 'Database', name: '모바일 도구', href: '#', indent: 1 },
        { icon: 'Book', name: '튜토리얼', indent: 0 },
        { icon: 'Code', name: '프론트엔드', href: '#', indent: 1 },
        { icon: 'Server', name: '백엔드', href: '#', indent: 1 },
        { icon: 'HelpCircle', name: '생산성', href: '#', indent: 1 },
        { icon: 'Code', name: '스크립트', href: '#', indent: 1 },
        { icon: 'Code', name: '코딩', href: '#', indent: 0 },
        { icon: 'Lock', name: '리버스', href: '#', indent: 0 },
      ],
      sidebar: {
        progress: '단어 수',
        author: '저자',
        ad: '광고',
        tagcloud: '태그 클라우드',
        statistic: '통계',
        toc: '목차',
        docNav: '문서 목차',
      },
      search: {
        placeholder: '문서 검색 (⌘K)',
        noResults: '"{query}"와 관련된 결과를 찾을 수 없습니다. 다른 키워드를 시도하세요',
        loading: '검색 중...',
        initialTip: '키보드 탐색을 지원합니다. Windows 사용자는 ⌘ 대신 Ctrl을 사용하세요',
        clear: '검색 지우기',
        viewDetails: '자세히 보기',
        results: '개의 결과',
        localProvider: '로컬 오프라인 검색',
        algoliaProvider: 'Algolia 온라인 검색',
        shortcuts: {
          open: '검색 열기',
          browse: '탐색',
          select: '선택',
          close: '닫기',
        },
      },
      widget: {
        author: {
          name: 'StarRead',
          description: '계속 나아가기',
        },
        ad: {
          title: '옵시디언 블로그',
          description: '댓글, 입자 효과, 카테고리 지원',
          buttonText: '자세히 보기',
        },
        categories: [
          { name: 'Theme Guide', title: '테마 가이드' },
          { name: 'Help', title: '도움말' },
        ],
        carousel: {
          title: '캐러셀',
        },
        banner: {
          title: 'StarRead 테마',
          tags: ['Vite+Tailwindcss 기반', '다크 모드 지원', '모듈식 컴포넌트'],
        },
      },
    },
    '/ru/': {
      lang: 'ru-RU',
      selectLanguageName: 'Русский',
      flag: '🇷🇺',
      randomArticle: 'Случайная статья',
      title: 'Тема StarRead',
      description: 'Современная тема для блога на базе Astro',
      footer: {
        text: '© 2025 StarRead - Продолжайте двигаться вперед',
      },
      navbar: [
        { icon: 'Home', name: 'Главная', href: '/ru/', indent: 0 },
        { icon: 'Database', name: 'Программное обеспечение', indent: 0 },
        { icon: 'Database', name: 'Windows Tools', href: '#', indent: 1 },
        { icon: 'Database', name: 'Mac Tools', href: '#', indent: 1 },
        { icon: 'Database', name: 'Linux Tools', href: '#', indent: 1 },
        { icon: 'Database', name: 'Mobile Tools', href: '#', indent: 1 },
        { icon: 'Book', name: 'Учебники', indent: 0 },
        { icon: 'Code', name: 'Фронтенд', href: '#', indent: 1 },
        { icon: 'Server', name: 'Бэкенд', href: '#', indent: 1 },
        { icon: 'HelpCircle', name: 'Производительность', href: '#', indent: 1 },
        { icon: 'Code', name: 'Скрипты', href: '#', indent: 1 },
        { icon: 'Code', name: 'Кодирование', href: '#', indent: 0 },
        { icon: 'Lock', name: 'Реверс', href: '#', indent: 0 },
      ],
      sidebar: {
        progress: 'Количество слов',
        author: 'Автор',
        ad: 'Реклама',
        tagcloud: 'Облако тегов',
        statistic: 'Статистика',
        toc: 'Оглавление',
        docNav: 'Содержание',
      },
      search: {
        placeholder: 'Поиск документов (⌘K)',
        noResults: 'Ничего не найдено по запросу "{query}", попробуйте другие ключевые слова',
        loading: 'Идет поиск...',
        initialTip: 'Поддерживается навигация с клавиатуры. Пользователи Windows используйте Ctrl вместо ⌘',
        clear: 'Очистить поиск',
        viewDetails: 'Подробнее',
        results: 'результатов',
        localProvider: 'Локальный поиск',
        algoliaProvider: 'Поиск Algolia',
        shortcuts: {
          open: 'Открыть поиск',
          browse: 'Обзор',
          select: 'Выбрать',
          close: 'Закрыть',
        },
      },
      widget: {
        author: {
          name: 'StarRead',
          description: 'Продолжайте двигаться вперед',
        },
        ad: {
          title: 'Obsidian Blog',
          description: 'Поддерживает комментарии, частицы, категории',
          buttonText: 'Узнать больше',
        },
        categories: [
          { name: 'Theme Guide', title: 'Руководство темы' },
          { name: 'Help', title: 'Помощь' },
        ],
        carousel: {
          title: 'Карусель',
        },
        banner: {
          title: 'Тема StarRead',
          tags: ['Основана на Vite+Tailwindcss', 'Темный режим', 'Модульные компоненты'],
        },
      },
    },
  },
};
