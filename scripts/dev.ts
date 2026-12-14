// 本地预览：先构建，再用 PORT（默认 3000）托管 dist/。改了源码重跑本命令。
import { join, normalize } from 'node:path'

const build = Bun.spawnSync(['bun', 'run', 'scripts/build.ts'], {
  stdio: ['inherit', 'inherit', 'inherit'],
})
if (build.exitCode !== 0) process.exit(build.exitCode ?? 1)

const root = normalize(join(process.cwd(), 'dist'))
const server = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  async fetch(req) {
    const p = new URL(req.url).pathname
    const file = normalize(join(root, p === '/' ? 'index.html' : p))
    if (!file.startsWith(root)) return new Response('forbidden', { status: 403 })
    const f = Bun.file(file)
    return (await f.exists()) ? new Response(f) : new Response('not found', { status: 404 })
  },
})
console.warn(`预览：http://localhost:${server.port}`)
