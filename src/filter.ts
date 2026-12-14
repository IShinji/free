import type { Filters, Lang, Resource } from './types.ts'

export const DEFAULT_FILTERS: Filters = {
  query: '',
  category: 'all',
  freeType: 'all',
  noCardOnly: false,
  sort: 'added',
}

function haystack(r: Resource): string {
  return [r.name, r.description.zh, r.description.en, r.quota.zh, r.quota.en, ...(r.tags ?? [])]
    .join('\n')
    .toLowerCase()
}

function matches(r: Resource, f: Filters, words: string[]): boolean {
  if (f.category !== 'all' && r.category !== f.category) return false
  if (f.freeType !== 'all' && r.freeType !== f.freeType) return false
  if (f.noCardOnly && r.needCard !== false) return false
  const text = haystack(r)
  return words.every((w) => text.includes(w))
}

/** 过滤并排序；不修改入参。添加日期相同时按名称稳定排序。 */
export function applyFilters(list: readonly Resource[], f: Filters, lang: Lang): Resource[] {
  const words = f.query.toLowerCase().split(/\s+/).filter(Boolean)
  const out = list.filter((r) => matches(r, f, words))
  const byName = (a: Resource, b: Resource) => a.name.localeCompare(b.name, lang)
  if (f.sort === 'name') return out.sort(byName)
  return out.sort((a, b) => b.added.localeCompare(a.added) || byName(a, b))
}
