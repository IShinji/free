// 基线配置的项目入口：基线副本在 scripts/baseline/web/，不直接改副本。
import base from './scripts/baseline/web/eslint.config.js'

export default [...base, { ignores: ['scripts/baseline/**'] }]
