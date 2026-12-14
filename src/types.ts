export const CATEGORIES = [
  'compute',
  'hosting',
  'database',
  'storage',
  'auth',
  'ai',
  'monitoring',
  'cicd',
  'email',
  'other',
] as const
export type Category = (typeof CATEGORIES)[number]

export const FREE_TYPES = ['forever', 'trial', 'credits'] as const
export type FreeType = (typeof FREE_TYPES)[number]

export const LANGS = ['zh', 'en'] as const
export type Lang = (typeof LANGS)[number]

export type Localized = Record<Lang, string>

export interface Resource {
  name: string
  url: string
  category: Category
  description: Localized
  freeType: FreeType
  quota: Localized
  /** 是否需要绑卡；官网没写清楚就省略（页面显示「未知」） */
  needCard?: boolean
  /** 添加日期 YYYY-MM-DD */
  added: string
  /** 最后核实日期 YYYY-MM-DD；没核实过就省略 */
  verified?: string
  tags?: string[]
}

export type SortKey = 'added' | 'name'

export interface Filters {
  query: string
  category: Category | 'all'
  freeType: FreeType | 'all'
  noCardOnly: boolean
  sort: SortKey
}
