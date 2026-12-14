import { CATEGORIES, FREE_TYPES, LANGS, type Resource } from './types.ts'

const DATE = /^\d{4}-\d{2}-\d{2}$/

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function checkLocalized(v: unknown, field: string, errs: string[]): void {
  if (!isRecord(v)) {
    errs.push(`${field} 必须是 {zh, en} 对象`)
    return
  }
  for (const lang of LANGS) {
    const s = v[lang]
    if (typeof s !== 'string' || s.trim() === '') errs.push(`${field}.${lang} 不能为空`)
  }
}

function checkDate(v: unknown, field: string, errs: string[]): void {
  if (typeof v !== 'string' || !DATE.test(v) || Number.isNaN(Date.parse(v))) {
    errs.push(`${field} 必须是 YYYY-MM-DD`)
  }
}

function checkUrl(v: unknown, errs: string[]): void {
  if (typeof v !== 'string') {
    errs.push('url 必须是字符串')
    return
  }
  try {
    if (new URL(v).protocol !== 'https:') errs.push('url 必须是 https://')
  } catch {
    errs.push('url 不是合法的 URL')
  }
}

/** 返回错误列表；空数组表示合法。 */
export function validateResource(r: unknown): string[] {
  const errs: string[] = []
  if (!isRecord(r)) return ['记录必须是对象']
  if (typeof r.name !== 'string' || r.name.trim() === '') errs.push('name 不能为空')
  checkUrl(r.url, errs)
  if (!(CATEGORIES as readonly unknown[]).includes(r.category)) {
    errs.push(`category 必须是 ${CATEGORIES.join(' / ')}`)
  }
  if (!(FREE_TYPES as readonly unknown[]).includes(r.freeType)) {
    errs.push(`freeType 必须是 ${FREE_TYPES.join(' / ')}`)
  }
  checkLocalized(r.description, 'description', errs)
  checkLocalized(r.quota, 'quota', errs)
  if (r.needCard !== undefined && typeof r.needCard !== 'boolean') {
    errs.push('needCard 必须是 true / false，未知就省略')
  }
  checkDate(r.added, 'added', errs)
  if (r.verified !== undefined) checkDate(r.verified, 'verified', errs)
  if (
    r.tags !== undefined &&
    !(Array.isArray(r.tags) && r.tags.every((t) => typeof t === 'string'))
  ) {
    errs.push('tags 必须是字符串数组')
  }
  return errs
}

/** 校验整份数据：逐条合法 + url 不重复。有错抛出带条目名的错误。 */
export function parseResources(data: unknown): Resource[] {
  if (!Array.isArray(data)) throw new Error('数据必须是数组')
  const seen = new Set<string>()
  const all: string[] = []
  data.forEach((item: unknown, i) => {
    const label = isRecord(item) && typeof item.name === 'string' ? item.name : `#${i}`
    for (const e of validateResource(item)) all.push(`${label}: ${e}`)
    if (isRecord(item) && typeof item.url === 'string') {
      if (seen.has(item.url)) all.push(`${label}: url 重复 ${item.url}`)
      seen.add(item.url)
    }
  })
  if (all.length > 0) throw new Error(all.join('\n'))
  return data as Resource[]
}
