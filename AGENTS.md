# AGENTS.md

本项目是一份静态的「免费开发资源」列表：`data/resources.json` 是唯一数据源，网页与 README 都由它生成。

## 工程基线

按 **dev-baseline**（私有仓库 IShinji/dev-baseline）执行，版本见 `.baseline-version`。`scripts/baseline/` 是基线副本，**不直接改**（`sync.sh --check` 会失败）；要改口径先改 dev-baseline 再同步。本项目只有 web 一端：ESLint 严格档 + tsc + Prettier，bun 管依赖。

## 本项目的差异

- 语言：TypeScript，无前端框架；页面只用 DOM API（基线禁止 innerHTML）。
- 基线 web 配置放在 `scripts/baseline/web/`，根目录 `eslint.config.js` 引用它；`bun run lint` 通过 `WEB_DIR=../../.. ` 指到仓库根。
- **TypeScript 固定在 6.x**：typescript-eslint 8.75.0 不支持 TS 7.0（启动即报错）。解除条件：typescript-eslint 支持 TS 7 后升级并去掉本条（上游跟踪见 typescript-eslint#10940）。
- `README.md` 是生成物（已在 `.prettierignore`），改数据后 `bun run readme`；`bun test` 与 `verify-all` 会检查两者一致。
- CI 用本地门禁：`bash scripts/verify-all.sh`（基线副本校验 → 压制守卫 → lint → 单测 → README 一致 → 构建）。不依赖 GitHub Actions。

## 数据规则

- 每条资源必须有 `added`（添加日期）；`verified` 只在**真的核对过官网**后填，没核对就省略，页面会显示「未核实」。
- `needCard` 官网没写清楚就**省略**（页面显示「未知」，「仅显示确认无需绑卡」筛选会排除它），不要猜；`quota` 只写官网页面上有的数字。
- 链接必须 https；`url` 不得重复；中英文描述与额度都要写。校验在 `src/validate.ts`。
- 免费额度会变：新增或更新条目时，来源是官网页面，别凭记忆写数字。
- 添加：`bun run add`（交互式，自动填日期、校验、更新 README），或直接编辑 JSON 后 `bun run readme`。

## 命令

| 命令             | 作用                                                                          |
| ---------------- | ----------------------------------------------------------------------------- |
| `bun run dev`    | 构建并在 `PORT`（默认 3000）预览 `dist/`                                      |
| `bun run build`  | 产物到 `dist/`（Cloudflare Pages：构建命令 `bun run build`，输出目录 `dist`） |
| `bun run verify` | 全部门禁                                                                      |

## 提交

逐个 `git add <文件>`，不用 `git add -A`；提交信息中文；推送前提交按主题整理（`scripts/baseline/commit-shape-check.sh`）。仓库内不放真实 IP、令牌、个人邮箱与本机路径。
