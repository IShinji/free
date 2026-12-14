// 交互式添加一条资源：bun run add。会校验、自动填添加日期、写回 data/resources.json 并重新生成 README。
import { createInterface } from 'node:readline/promises'
import { CATEGORIES, FREE_TYPES, type Resource } from '../src/types.ts'
import { parseResources } from '../src/validate.ts'

const rl = createInterface({ input: process.stdin, output: process.stdout })
const ask = async (q: string): Promise<string> => (await rl.question(q)).trim()

async function choose<T extends string>(label: string, items: readonly T[]): Promise<T> {
  for (;;) {
    const v = await ask(`${label} (${items.join(' / ')}): `)
    const hit = items.find((i) => i === v)
    if (hit) return hit
    console.warn('请输入列表里的值')
  }
}

const today = new Date().toISOString().slice(0, 10)
const tags = (await ask('标签（逗号分隔，可空）: '))
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
const entry: Resource = {
  name: await ask('名称: '),
  url: await ask('链接 (https://…): '),
  category: await choose('分类', CATEGORIES),
  description: { zh: await ask('中文描述: '), en: await ask('English description: ') },
  freeType: await choose('免费类型', FREE_TYPES),
  quota: { zh: await ask('中文额度: '), en: await ask('English quota: ') },
  needCard: (await ask('需要绑卡？(y/N): ')).toLowerCase() === 'y',
  added: today,
  verified: today,
  ...(tags.length > 0 ? { tags } : {}),
}
rl.close()

const file = Bun.file('data/resources.json')
const next = parseResources([...(await file.json()), entry])
await Bun.write(file, `${JSON.stringify(next, null, 2)}\n`)
Bun.spawnSync(['bun', 'run', 'readme'], { stdio: ['inherit', 'inherit', 'inherit'] })
Bun.spawnSync(['bunx', 'prettier', '--write', 'data/resources.json'], {
  stdio: ['inherit', 'inherit', 'inherit'],
})
console.warn(`已添加：${entry.name}（核实日期记为今天，请确认确实核实过官网）`)
