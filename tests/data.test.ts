import { describe, expect, test } from 'bun:test'
import { renderReadme } from '../src/readme.ts'
import { parseResources, validateResource } from '../src/validate.ts'

const good = {
  name: 'X',
  url: 'https://x.example.org',
  category: 'ai',
  description: { zh: 'a', en: 'b' },
  freeType: 'trial',
  quota: { zh: 'a', en: 'b' },
  needCard: true,
  added: '2026-12-13',
}

describe('data', () => {
  test('data/resources.json 全部合法', async () => {
    const data = parseResources(await Bun.file('data/resources.json').json())
    expect(data.length).toBeGreaterThan(0)
  })
  test('README.md 与数据一致', async () => {
    const data = parseResources(await Bun.file('data/resources.json').json())
    expect(await Bun.file('README.md').text()).toBe(renderReadme(data))
  })
})

describe('validateResource', () => {
  test('合法记录无错误', () => {
    expect(validateResource(good)).toEqual([])
  })
  test.each([
    ['http 链接', { ...good, url: 'http://x.example.org' }],
    ['未知分类', { ...good, category: 'nope' }],
    ['缺英文描述', { ...good, description: { zh: 'a', en: '' } }],
    ['坏日期', { ...good, added: '2026-13-40' }],
    ['needCard 非布尔', { ...good, needCard: 'no' }],
    ['verified 格式错', { ...good, verified: 'yesterday' }],
  ])('拒绝：%s', (_label, bad) => {
    expect(validateResource(bad).length).toBeGreaterThan(0)
  })
  test('url 重复整体报错', () => {
    expect(() => parseResources([good, { ...good, name: 'Y' }])).toThrow('url 重复')
  })
})
