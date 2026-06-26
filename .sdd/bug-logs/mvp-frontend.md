## 第 1 次验收 FAIL — 2026-06-26 12:25

### 本轮新增问题
| # | 问题 | 标准 | 位置 | 修复建议 |
|---|------|------|------|----------|
| 1 | storage.migrate() 未处理 top-level apiKey → settings.apiKey 迁移 | C.代码质量（storage.js 含版本迁移） | frontend/src/utils/storage.js:146-163 | 在 migrate() 中添加 if (data.apiKey !== undefined && !data.settings?.apiKey) { data.settings = data.settings || {}; data.settings.apiKey = data.apiKey } |
| 2 | storage.test.js 迁移测试断言错误 | A.构建验证（test 必须全部通过） | frontend/src/utils/storage.test.js:187 | 同上，根修复后此测试应通过 |
| 3 | storage.test.js 删除测试隔离失败 | A.构建验证（test 必须全部通过） | frontend/src/utils/storage.test.js:147-157 | beforeEach 中添加更彻底的 localStorage 清理 |
| 4 | storage.test.js 错误处理测试失败 | A.构建验证（test 必须全部通过） | frontend/src/utils/storage.test.js:65-76 | 检查 jsdom 下 monkey-patch 行为，考虑改用 spy 或其他模拟方式 |
| 5 | vitest 配置未排除 macOS ._ AppleDouble 文件 | A.构建验证（test 必须全部通过） | frontend/vitest.config.js:10 | include 中排除 `._` 文件或添加 exclude: ['**/._*'] |

### 第 1 轮修复 — 2026-06-26 12:35

| # | 问题 | 状态 | 修复方案 | 验证 |
|---|------|------|---------|------|
| 1 | storage.migrate() 老字段未映射 | ✅ 已修复 | 用 `Object.assign` 合并 settings，防止 `undefined` 覆盖默认值 | ✅ test: 25 PASS |
| 2 | vitest 未排除 macOS `._` 文件 | ✅ 已修复 | `exclude: ['**/._*', '**/node_modules/**', '**/dist/**']` | ✅ test: 25 PASS |
| 3 | storage.test.js 删除测试隔离失败 | ✅ 已修复 | `should delete a report` 改用 `setItem` 直接写入测试数据 | ✅ test: 25 PASS |
| 4 | storage.test.js QuotaExceededError mock 失效 | ✅ 已修复 | `vi.spyOn(Storage.prototype, 'setItem').mockImplementation()` + `vi.restoreAllMocks()` | ✅ test: 25 PASS |
| 5 | 模型名 `deepseek-v4-flash` 不规范 | ✅ 已修复 | 全部替换为 `deepseek-chat`（storage.js / deepseek.js / PageInput.vue / deepseek.test.js） | ✅ build: success |

### 本轮已修复问题（与上轮对比）
| # | 问题 | 状态 |
|---|------|------|
| — | 首次验收，无历史记录 | — |

### 重复问题标记
- [ ] 本轮问题与历史问题同类（首次验收，无历史）
- [ ] 如标记为重复，必须在「系统级经验」中建议更新 harness-core 规则
