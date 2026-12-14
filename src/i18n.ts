import type { Category, FreeType, Lang } from './types.ts'

interface Strings {
  title: string
  subtitle: string
  search: string
  allCategories: string
  allTypes: string
  noCardOnly: string
  sortBy: string
  sortAdded: string
  sortName: string
  colName: string
  colCategory: string
  colQuota: string
  colType: string
  colCard: string
  colAdded: string
  colVerified: string
  needCard: string
  noCard: string
  cardUnknown: string
  unverified: string
  count: (n: number, total: number) => string
  empty: string
  loadFailed: string
  theme: string
  langButton: string
  github: string
  category: Record<Category, string>
  freeType: Record<FreeType, string>
}

export const STRINGS: Record<Lang, Strings> = {
  zh: {
    title: '免费开发资源',
    subtitle: '收集有免费额度的开发资源，额度随时可能变化，使用前请以官网为准。',
    search: '搜索名称、描述、标签…',
    allCategories: '全部分类',
    allTypes: '全部类型',
    noCardOnly: '仅显示确认无需绑卡',
    sortBy: '排序',
    sortAdded: '最近添加',
    sortName: '名称',
    colName: '名称',
    colCategory: '分类',
    colQuota: '免费额度',
    colType: '类型',
    colCard: '绑卡',
    colAdded: '添加时间',
    colVerified: '核实时间',
    needCard: '需要',
    noCard: '不需要',
    cardUnknown: '未知',
    unverified: '未核实',
    count: (n, total) => `共 ${n} / ${total} 项`,
    empty: '没有符合条件的资源',
    loadFailed: '数据加载失败，请稍后刷新重试',
    theme: '切换主题',
    langButton: 'English',
    github: '在 GitHub 上投稿',
    category: {
      compute: '计算',
      hosting: '托管',
      database: '数据库',
      storage: '存储',
      auth: '身份认证',
      ai: 'AI',
      monitoring: '监控',
      cicd: 'CI / CD',
      email: '邮件',
      other: '其他',
    },
    freeType: { forever: '永久免费', trial: '限时试用', credits: '一次性额度' },
  },
  en: {
    title: 'Free Dev Resources',
    subtitle:
      'A curated list of developer resources with free tiers. Quotas change; check the official site first.',
    search: 'Search name, description, tags…',
    allCategories: 'All categories',
    allTypes: 'All types',
    noCardOnly: 'Confirmed no card only',
    sortBy: 'Sort',
    sortAdded: 'Recently added',
    sortName: 'Name',
    colName: 'Name',
    colCategory: 'Category',
    colQuota: 'Free quota',
    colType: 'Type',
    colCard: 'Card',
    colAdded: 'Added',
    colVerified: 'Verified',
    needCard: 'Required',
    noCard: 'Not required',
    cardUnknown: 'Unknown',
    unverified: 'Unverified',
    count: (n, total) => `${n} of ${total}`,
    empty: 'No resources match',
    loadFailed: 'Failed to load data. Please refresh and try again.',
    theme: 'Toggle theme',
    langButton: '中文',
    github: 'Contribute on GitHub',
    category: {
      compute: 'Compute',
      hosting: 'Hosting',
      database: 'Database',
      storage: 'Storage',
      auth: 'Auth',
      ai: 'AI',
      monitoring: 'Monitoring',
      cicd: 'CI / CD',
      email: 'Email',
      other: 'Other',
    },
    freeType: { forever: 'Free forever', trial: 'Trial', credits: 'One-time credits' },
  },
}

export function detectLang(saved: string | null, browser: string): Lang {
  if (saved === 'zh' || saved === 'en') return saved
  return browser.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}
