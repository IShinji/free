import { DEFAULT_FILTERS, applyFilters } from './filter.ts'
import { STRINGS, detectLang } from './i18n.ts'
import {
  CATEGORIES,
  FREE_TYPES,
  type Category,
  type Filters,
  type FreeType,
  type Lang,
  type Resource,
  type SortKey,
} from './types.ts'
import { parseResources } from './validate.ts'

interface State {
  lang: Lang
  filters: Filters
  data: Resource[]
}

const state: State = { lang: 'zh', filters: { ...DEFAULT_FILTERS }, data: [] }

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

function byId<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id)
  if (!node) throw new Error(`缺少元素 #${id}`)
  return node as T
}

function option(value: string, label: string): HTMLOptionElement {
  return el('option', { value, textContent: label })
}

function fillSelect(
  sel: HTMLSelectElement,
  first: string,
  items: readonly [string, string][],
): void {
  const current = sel.value
  sel.replaceChildren(option('all', first), ...items.map(([v, l]) => option(v, l)))
  sel.value = current || 'all'
}

function renderStatic(): void {
  const t = STRINGS[state.lang]
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en'
  document.title = t.title
  byId('title').textContent = t.title
  byId('subtitle').textContent = t.subtitle
  byId('lang-btn').textContent = t.langButton
  byId<HTMLButtonElement>('theme-btn').ariaLabel = t.theme
  byId('contribute').textContent = t.github
  byId<HTMLInputElement>('q').placeholder = t.search
  byId('no-card-label').textContent = t.noCardOnly
  byId('sort-label').textContent = t.sortBy
  const sort = byId<HTMLSelectElement>('sort')
  sort.replaceChildren(option('added', t.sortAdded), option('name', t.sortName))
  sort.value = state.filters.sort
  fillSelect(
    byId('category'),
    t.allCategories,
    CATEGORIES.map((c) => [c, t.category[c]]),
  )
  fillSelect(
    byId('free-type'),
    t.allTypes,
    FREE_TYPES.map((c) => [c, t.freeType[c]]),
  )
}

function headRow(): HTMLTableRowElement {
  const t = STRINGS[state.lang]
  const cols = [
    t.colName,
    t.colCategory,
    t.colQuota,
    t.colType,
    t.colCard,
    t.colAdded,
    t.colVerified,
  ]
  return el('tr', {}, ...cols.map((c) => el('th', { scope: 'col', textContent: c })))
}

function cell(label: string, ...content: (Node | string)[]): HTMLTableCellElement {
  const td = el('td', {}, ...content)
  td.dataset.label = label
  return td
}

function nameCell(r: Resource): HTMLTableCellElement {
  const link = el('a', {
    href: r.url,
    textContent: r.name,
    target: '_blank',
    rel: 'noopener noreferrer',
  })
  const desc = el('p', { className: 'desc', textContent: r.description[state.lang] })
  return cell(STRINGS[state.lang].colName, link, desc)
}

function cardBadge(r: Resource): HTMLSpanElement {
  const t = STRINGS[state.lang]
  if (r.needCard === undefined)
    return el('span', { className: 'badge card-unknown', textContent: t.cardUnknown })
  return el('span', {
    className: r.needCard ? 'badge card-yes' : 'badge card-no',
    textContent: r.needCard ? t.needCard : t.noCard,
  })
}

function row(r: Resource): HTMLTableRowElement {
  const t = STRINGS[state.lang]
  const typeBadge = el('span', {
    className: `badge type-${r.freeType}`,
    textContent: t.freeType[r.freeType],
  })
  const card = cardBadge(r)
  const verified = r.verified ?? t.unverified
  return el(
    'tr',
    {},
    nameCell(r),
    cell(t.colCategory, t.category[r.category]),
    cell(t.colQuota, r.quota[state.lang]),
    cell(t.colType, typeBadge),
    cell(t.colCard, card),
    cell(t.colAdded, el('time', { dateTime: r.added, textContent: r.added })),
    cell(
      t.colVerified,
      r.verified ? el('time', { dateTime: verified, textContent: verified }) : verified,
    ),
  )
}

function renderTable(): void {
  const t = STRINGS[state.lang]
  const rows = applyFilters(state.data, state.filters, state.lang)
  byId('count').textContent = t.count(rows.length, state.data.length)
  byId('empty').hidden = rows.length > 0
  byId('empty').textContent = t.empty
  byId('table-wrap').hidden = rows.length === 0
  byId('thead').replaceChildren(headRow())
  byId('tbody').replaceChildren(...rows.map(row))
}

function renderAll(): void {
  renderStatic()
  renderTable()
}

function setTheme(theme: 'light' | 'dark'): void {
  document.documentElement.dataset.theme = theme
  localStorage.setItem('theme', theme)
}

function initTheme(): void {
  const saved = localStorage.getItem('theme')
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches
  setTheme(saved === 'light' || saved === 'dark' ? saved : dark ? 'dark' : 'light')
  byId('theme-btn').addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
  })
}

function bindFilters(): void {
  const on = <T extends HTMLElement>(id: string, ev: string, fn: (n: T) => void) => {
    byId<T>(id).addEventListener(ev, () => {
      fn(byId<T>(id))
      renderTable()
    })
  }
  on<HTMLInputElement>('q', 'input', (n) => (state.filters.query = n.value))
  on<HTMLSelectElement>(
    'category',
    'change',
    (n) => (state.filters.category = n.value as Category | 'all'),
  )
  on<HTMLSelectElement>(
    'free-type',
    'change',
    (n) => (state.filters.freeType = n.value as FreeType | 'all'),
  )
  on<HTMLInputElement>('no-card', 'change', (n) => (state.filters.noCardOnly = n.checked))
  on<HTMLSelectElement>('sort', 'change', (n) => (state.filters.sort = n.value as SortKey))
  byId('lang-btn').addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh'
    localStorage.setItem('lang', state.lang)
    renderAll()
  })
}

async function load(): Promise<void> {
  const res = await fetch('data/resources.json')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  state.data = parseResources(await res.json())
}

async function main(): Promise<void> {
  state.lang = detectLang(localStorage.getItem('lang'), navigator.language)
  initTheme()
  bindFilters()
  renderStatic()
  try {
    await load()
  } catch (e) {
    console.error(e)
    byId('empty').hidden = false
    byId('empty').textContent = STRINGS[state.lang].loadFailed
    return
  }
  renderTable()
}

void main()
