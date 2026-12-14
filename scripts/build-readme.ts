// 用法：bun run readme            重新生成 README.md
//       bun run readme --check    只检查 README.md 是否与数据一致（verify-all 用）
import { renderReadme } from '../src/readme.ts'
import { parseResources } from '../src/validate.ts'

const data = parseResources(await Bun.file('data/resources.json').json())
const next = renderReadme(data)

if (process.argv.includes('--check')) {
  const current = (await Bun.file('README.md').exists()) ? await Bun.file('README.md').text() : ''
  if (current !== next) {
    console.error('README.md 与 data/resources.json 不一致，请运行 bun run readme')
    process.exit(1)
  }
} else {
  await Bun.write('README.md', next)
  console.warn('README.md 已更新')
}
