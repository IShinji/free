// 构建：bundle src/main.ts → dist/app.js，拷贝 public/ 与 data/ 到 dist/。
import { cp, mkdir, rm } from 'node:fs/promises'
import { parseResources } from '../src/validate.ts'

parseResources(await Bun.file('data/resources.json').json())

await rm('dist', { recursive: true, force: true })
await mkdir('dist', { recursive: true })
const result = await Bun.build({
  entrypoints: ['src/main.ts'],
  outdir: 'dist',
  naming: 'app.js',
  target: 'browser',
  minify: true,
})
if (!result.success) {
  for (const m of result.logs) console.error(m)
  process.exit(1)
}
await cp('public', 'dist', { recursive: true })
await cp('data', 'dist/data', { recursive: true })
console.warn('已构建到 dist/')
