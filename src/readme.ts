import { STRINGS } from './i18n.ts'
import type { Lang, Resource } from './types.ts'

const REPO = 'https://github.com/IShinji/free'

function esc(s: string): string {
  return s.replaceAll('|', '\\|').replaceAll('\n', ' ')
}

function cardText(r: Resource, lang: Lang): string {
  const t = STRINGS[lang]
  if (r.needCard === undefined) return t.cardUnknown
  return r.needCard ? t.needCard : t.noCard
}

function table(list: readonly Resource[], lang: Lang): string {
  const t = STRINGS[lang]
  const head = [t.colName, t.colCategory, t.colQuota, t.colType, t.colCard, t.colAdded]
  const lines = [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`]
  for (const r of list) {
    lines.push(
      `| [${esc(r.name)}](${r.url}) — ${esc(r.description[lang])} | ${t.category[r.category]} | ${esc(r.quota[lang])} | ${t.freeType[r.freeType]} | ${cardText(r, lang)} | ${r.added} |`,
    )
  }
  return lines.join('\n')
}

/** 由 data/resources.json 生成 README.md；README 不手改，改数据后 `bun run readme`。 */
export function renderReadme(data: readonly Resource[]): string {
  const sorted = [...data].sort(
    (a, b) => b.added.localeCompare(a.added) || a.name.localeCompare(b.name),
  )
  return `<!-- 本文件由 scripts/build-readme.ts 从 data/resources.json 生成，请勿手改 -->

# 免费开发资源 / Free Dev Resources

${STRINGS.zh.subtitle}

${STRINGS.en.subtitle}

共 ${sorted.length} 项 / ${sorted.length} entries。可筛选的网页版见部署站点；投稿见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 中文

${table(sorted, 'zh')}

## English

${table(sorted, 'en')}

---

数据文件：[data/resources.json](data/resources.json)。仓库：${REPO}
`
}
