import { describe, expect, test } from 'bun:test'
import { DEFAULT_FILTERS, applyFilters } from '../src/filter.ts'
import type { Resource } from '../src/types.ts'

const base: Resource = {
  name: 'A',
  url: 'https://a.example.org',
  category: 'hosting',
  description: { zh: '静态托管', en: 'static hosting' },
  freeType: 'forever',
  quota: { zh: '额度甲', en: 'quota a' },
  needCard: false,
  added: '2026-01-01',
}
const list: Resource[] = [
  base,
  {
    ...base,
    name: 'B',
    description: { zh: '托管数据库', en: 'managed database' },
    url: 'https://b.example.org',
    category: 'database',
    freeType: 'trial',
    needCard: true,
    added: '2026-03-01',
    tags: ['postgres'],
  },
  { ...base, name: 'C', url: 'https://c.example.org', freeType: 'credits', added: '2026-03-01' },
]
const names = (f: Partial<typeof DEFAULT_FILTERS>) =>
  applyFilters(list, { ...DEFAULT_FILTERS, ...f }, 'en').map((r) => r.name)

describe('applyFilters', () => {
  test('默认按添加时间倒序，同日按名称', () => {
    expect(names({})).toEqual(['B', 'C', 'A'])
  })
  test('按名称排序', () => {
    expect(names({ sort: 'name' })).toEqual(['A', 'B', 'C'])
  })
  test('分类与类型叠加', () => {
    expect(names({ category: 'hosting' })).toEqual(['C', 'A'])
    expect(names({ category: 'hosting', freeType: 'credits' })).toEqual(['C'])
  })
  test('仅确认无需绑卡：needCard 未知的不算', () => {
    expect(names({ noCardOnly: true })).toEqual(['C', 'A'])
    expect(
      applyFilters(
        [{ ...base, needCard: undefined }],
        { ...DEFAULT_FILTERS, noCardOnly: true },
        'en',
      ),
    ).toEqual([])
  })
  test('关键字不分大小写、多词取交集、能搜到标签与另一语言', () => {
    expect(names({ query: 'POSTGRES' })).toEqual(['B'])
    expect(names({ query: '静态 hosting' })).toEqual(['C', 'A'])
    expect(names({ query: 'nope' })).toEqual([])
  })
  test('不修改入参顺序', () => {
    const before = list.map((r) => r.name)
    names({ sort: 'name' })
    expect(list.map((r) => r.name)).toEqual(before)
  })
})
