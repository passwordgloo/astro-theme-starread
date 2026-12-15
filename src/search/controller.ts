/**
 * 搜索弹窗控制器
 *
 * 只依赖 `SearchProvider` 接口，具体走本地索引还是 Algolia 由外部注入，
 * 因此样式、交互、分页、键盘导航只有一份实现。
 */
import type { SearchHit, SearchProvider } from './types';

export interface SearchControllerOptions {
  provider: SearchProvider;
  pageSize: number;
  lang: string;
  languages: string[];
  defaultLang: string;
  labels: {
    results: string;
    localProvider: string;
    algoliaProvider: string;
    viewDetails: string;
  };
}

interface Elements {
  modal: HTMLElement;
  input: HTMLInputElement;
  close: HTMLElement | null;
  clear: HTMLElement | null;
  initial: HTMLElement;
  loading: HTMLElement;
  results: HTMLElement;
  noResults: HTMLElement;
  list: HTMLElement;
  count: HTMLElement;
  query: HTMLElement;
  noResultsQuery: HTMLElement;
  pagination: HTMLElement;
  prev: HTMLButtonElement;
  next: HTMLButtonElement;
  pageNumbers: HTMLElement;
  provider: HTMLElement;
}

function queryElements(): Elements | null {
  const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

  const modal = get<HTMLElement>('search-modal');
  const input = get<HTMLInputElement>('search-input');
  const list = get<HTMLElement>('search-results-list');
  if (!modal || !input || !list) return null;

  return {
    modal,
    input,
    close: get('search-close'),
    clear: get('search-clear'),
    initial: get<HTMLElement>('search-initial')!,
    loading: get<HTMLElement>('search-loading')!,
    results: get<HTMLElement>('search-results')!,
    noResults: get<HTMLElement>('search-no-results')!,
    list,
    count: get<HTMLElement>('search-results-count')!,
    query: get<HTMLElement>('search-query')!,
    noResultsQuery: get<HTMLElement>('search-no-results-query')!,
    pagination: get<HTMLElement>('search-pagination')!,
    prev: get<HTMLButtonElement>('prev-page')!,
    next: get<HTMLButtonElement>('next-page')!,
    pageNumbers: get<HTMLElement>('page-numbers')!,
    provider: get<HTMLElement>('search-provider')!,
  };
}

export function createSearchController(options: SearchControllerOptions) {
  const { provider, pageSize, languages, defaultLang, labels } = options;

  let lang = options.lang;
  let currentPage = 0;
  let currentQuery = '';
  let totalPages = 0;
  let totalHits = 0;
  let activeIndex = -1;
  let isOpen = false;
  let initializing: Promise<void> | null = null;
  let ready = false;
  let debounceTimer: number | undefined;

  const detectLang = () => {
    const first = window.location.pathname.replace(/^\/|\/$/g, '').split('/')[0];
    return languages.includes(first) ? first : defaultLang;
  };

  const ensureReady = () => {
    if (!initializing) {
      initializing = provider
        .init(lang)
        .then(() => {
          ready = true;
        })
        .catch((error) => {
          console.error('[search] 初始化失败', error);
        });
    }
    return initializing;
  };

  const setState = (state: 'initial' | 'loading' | 'results' | 'empty') => {
    const el = queryElements();
    if (!el) return;
    el.initial.classList.toggle('hidden', state !== 'initial');
    el.loading.classList.toggle('hidden', state !== 'loading');
    el.results.classList.toggle('hidden', state !== 'results');
    el.noResults.classList.toggle('hidden', state !== 'empty');
  };

  const providerLabel = () =>
    provider.name === 'algolia' ? labels.algoliaProvider : labels.localProvider;

  const renderProviderBadge = () => {
    const el = queryElements();
    if (!el) return;
    if (provider.name === 'algolia') {
      el.provider.innerHTML = `<span class="text-gray-600 dark:text-gray-400">${providerLabel()}</span>`;
    } else {
      el.provider.innerHTML = `
        <svg class="h-4 w-4 text-gray-500 dark:text-gray-400" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/></svg>
        <span class="text-gray-600 dark:text-gray-400">${providerLabel()}</span>
      `;
    }
  };

  const highlightActive = (index: number) => {
    const el = queryElements();
    if (!el) return;
    const items = el.list.querySelectorAll<HTMLElement>('.search-result-item');
    items.forEach((item, i) => {
      const active = i === index;
      item.classList.toggle('search-result-active', active);
      if (active) {
        activeIndex = index;
        item.scrollIntoView({ block: 'nearest' });
      }
    });
  };

  const renderHits = (hits: SearchHit[]) => {
    const el = queryElements();
    if (!el) return;

    el.list.innerHTML = hits
      .map((hit, index) => {
        const cover = hit.cover
          ? `<div class="flex-shrink-0"><img src="${hit.cover}" alt="" loading="lazy" class="w-20 h-20 object-cover rounded-md" /></div>`
          : `<div class="flex-shrink-0 w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center">
               <svg class="h-8 w-8 text-gray-400" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
             </div>`;

        return `<div class="search-result-item" data-index="${index}" data-url="${hit.route}">
          <div class="flex gap-3">
            ${cover}
            <div class="flex-1 min-w-0">
              <h4 class="font-medium text-gray-900 dark:text-white mb-1 line-clamp-1">${hit.titleHtml || hit.title}</h4>
              <p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-1">${hit.snippetHtml}</p>
              <span class="text-xs text-blue-500 hover:text-blue-600">${labels.viewDetails}</span>
            </div>
          </div>
        </div>`;
      })
      .join('');
  };

  const renderPagination = () => {
    const el = queryElements();
    if (!el) return;

    if (totalPages <= 1) {
      el.pagination.classList.add('hidden');
      return;
    }

    el.pagination.classList.remove('hidden');
    el.prev.disabled = currentPage === 0;
    el.next.disabled = currentPage >= totalPages - 1;

    const maxButtons = 7;
    let startPage = Math.max(0, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxButtons - 1);
    if (endPage - startPage < maxButtons - 1) {
      startPage = Math.max(0, endPage - maxButtons + 1);
    }

    const buttons: string[] = [];
    const addButton = (page: number) => {
      const active = page === currentPage;
      buttons.push(
        `<button data-page="${page}" class="px-3 py-1 rounded text-sm transition-colors ${
          active
            ? 'bg-blue-500 text-white'
            : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
        }">${page + 1}</button>`
      );
    };

    if (startPage > 0) {
      addButton(0);
      if (startPage > 1) buttons.push('<span class="px-2 text-gray-500">…</span>');
    }
    for (let i = startPage; i <= endPage; i++) addButton(i);
    if (endPage < totalPages - 1) {
      if (endPage < totalPages - 2) buttons.push('<span class="px-2 text-gray-500">…</span>');
      addButton(totalPages - 1);
    }

    el.pageNumbers.innerHTML = buttons.join('');
  };

  const runSearch = async (rawQuery: string) => {
    currentQuery = rawQuery;
    const query = rawQuery.trim();

    if (!query) {
      setState('initial');
      return;
    }

    setState('loading');

    try {
      await ensureReady();
      if (!ready) {
        setState('empty');
        return;
      }

      const result = await provider.search(query, currentPage, lang);
      totalHits = result.total;
      totalPages = Math.ceil(result.total / pageSize);

      if (result.hits.length === 0) {
        const el = queryElements();
        if (el) el.noResultsQuery.textContent = query;
        setState('empty');
        return;
      }

      const el = queryElements();
      if (!el) return;

      el.count.textContent = `${totalHits} ${labels.results}`;
      el.query.textContent = `"${query}"`;

      renderHits(result.hits);
      renderPagination();
      activeIndex = -1;
      setState('results');
    } catch (error) {
      console.error('[search] 检索失败', error);
      setState('empty');
    }
  };

  const open = () => {
    const el = queryElements();
    if (!el) return;

    isOpen = true;
    lang = detectLang();
    el.modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    renderProviderBadge();
    el.input.focus();
    setState('initial');
    // 打开后才开始加载索引，避免无谓的网络请求
    void ensureReady();
  };

  const close = () => {
    const el = queryElements();
    if (!el) return;

    isOpen = false;
    el.modal.classList.add('hidden');
    document.body.style.overflow = '';
    el.input.value = '';
    currentPage = 0;
    currentQuery = '';
    activeIndex = -1;
    setState('initial');
  };

  const bind = () => {
    const el = queryElements();
    if (!el) return false;
    if (el.modal.dataset.bound === 'true') return true;
    el.modal.dataset.bound = 'true';

    // 触发按钮可能有多处（导航栏 / 移动端侧边栏），统一绑定
    document.querySelectorAll<HTMLElement>('[data-search-toggle]').forEach((button) => {
      if (button.dataset.bound === 'true') return;
      button.dataset.bound = 'true';
      button.addEventListener('click', open);
    });
    el.close?.addEventListener('click', close);
    el.clear?.addEventListener('click', () => {
      el.input.value = '';
      setState('initial');
      el.input.focus();
    });

    el.modal.addEventListener('click', (event) => {
      if (event.target === el.modal) close();
    });

    el.input.addEventListener('input', (event) => {
      const value = (event.target as HTMLInputElement).value;
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        currentPage = 0;
        void runSearch(value);
      }, 200);
    });

    el.input.addEventListener('keydown', (event) => {
      const items = el.list.querySelectorAll<HTMLElement>('.search-result-item');

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (items.length > 0) highlightActive(Math.min(activeIndex + 1, items.length - 1));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (items.length > 0) highlightActive(Math.max(activeIndex - 1, 0));
      } else if (event.key === 'Enter') {
        event.preventDefault();
        const target = activeIndex >= 0 ? items[activeIndex] : items[0];
        const url = target?.dataset.url;
        if (url) window.location.href = url;
      }
    });

    el.list.addEventListener('click', (event) => {
      const item = (event.target as HTMLElement).closest<HTMLElement>('.search-result-item');
      if (item?.dataset.url) window.location.href = item.dataset.url;
    });

    el.list.addEventListener('mouseover', (event) => {
      const item = (event.target as HTMLElement).closest<HTMLElement>('.search-result-item');
      if (item?.dataset.index) highlightActive(Number(item.dataset.index));
    });

    el.prev.addEventListener('click', () => {
      if (currentPage > 0) {
        currentPage -= 1;
        void runSearch(currentQuery);
      }
    });

    el.next.addEventListener('click', () => {
      if (currentPage < totalPages - 1) {
        currentPage += 1;
        void runSearch(currentQuery);
      }
    });

    el.pageNumbers.addEventListener('click', (event) => {
      const button = (event.target as HTMLElement).closest<HTMLElement>('[data-page]');
      if (!button?.dataset.page) return;
      currentPage = Number(button.dataset.page);
      void runSearch(currentQuery);
    });

    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        isOpen ? close() : open();
        return;
      }
      if (event.key === 'Escape' && isOpen) close();
    });

    return true;
  };

  /** 弹窗固定在 body 下，避免被父级 transform/overflow 裁剪 */
  const mount = () => {
    const el = queryElements();
    if (!el) return;
    if (el.modal.parentElement && el.modal.parentElement.tagName !== 'BODY') {
      document.body.appendChild(el.modal);
    }
    bind();
  };

  mount();
  document.addEventListener('astro:page-load', mount);

  return { open, close, mount };
}
