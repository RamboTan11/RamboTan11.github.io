# 测试报告：domi-assistant MVP 前端验收

**测试时间**：2026-06-26 12:25
**Tester Agent ID**：tester-agent

## 结果：FAIL

---

## 验收标准逐条验证

| # | 标准 | 结果 | 说明 |
|---|------|------|------|
| A1 | package.json 包含 Vue3、Vite5、Pinia、Vue Router4、vitest | PASS | 依赖齐全，版本正确 |
| A2 | npm install 成功 | PASS | node_modules 已存在 |
| A3 | npm run build 成功 | PASS | 构建产物输出到 dist/，无错误 |
| A4 | npm run test 全部通过 | **FAIL** | 3 个测试失败，2 个测试套件因 ._ 文件报错 |
| A5 | dist/ 产物存在且包含 index.html | PASS | dist/index.html 存在，base 路径正确 `/domi-assistant/` |
| B1 | src/main.js 存在且非空 | PASS | 11 行有效代码 |
| B2 | src/App.vue 存在且非空 | PASS | 15 行有效代码 |
| B3 | src/router/index.js 存在且非空 | PASS | 36 行有效代码 |
| B4 | src/stores/index.js 存在且非空 | PASS | 131 行有效代码（Pinia store） |
| B5 | src/utils/storage.js 存在且非空 | PASS | 190 行有效代码 |
| B6 | src/api/deepseek.js 存在且非空 | PASS | 222 行有效代码 |
| B7 | src/styles/global.css 存在且非空 | PASS | 2202 行有效代码 |
| B8 | src/views/PageInput.vue 存在且非空 | PASS | 657 行有效代码 |
| B9 | src/views/PageReport.vue 存在且非空 | PASS | 581 行有效代码 |
| B10 | src/views/PageHistory.vue 存在且非空 | PASS | 295 行有效代码 |
| B11 | src/views/PageCompare.vue 存在且非空 | PASS | 463 行有效代码 |
| B12 | src/utils/storage.test.js 存在且非空 | PASS | 191 行有效代码 |
| B13 | src/api/deepseek.test.js 存在且非空 | PASS | 178 行有效代码 |
| B14 | vite.config.js 存在且包含 base 配置 | PASS | base: `/domi-assistant/` |
| B15 | frontend/README.md 存在 | PASS | 211 行文档 |
| C1 | storage.js 含 schemaVersion | PASS | SCHEMA_VERSION = 1，getData/setData 中使用 |
| C2 | storage.js 含 JSON 容错 | PASS | getData() 有 try-catch，setData() 有 try-catch |
| C3 | storage.js 含版本迁移逻辑 | PASS | migrate() 函数存在 |
| C4 | deepseek.js 含超时 | PASS | DEFAULT_TIMEOUT = 60000，setTimeout + AbortController |
| C5 | deepseek.js 含重试（≥1次） | PASS | MAX_RETRIES = 2，for 循环 attempt <= retries |
| C6 | deepseek.js 含错误处理 | PASS | try-catch，HTTP 状态码处理（401/429/其他） |
| C7 | PageInput.vue 含渠道增/删 | PASS | addChannel()、removeChannel() |
| C8 | PageInput.vue 含 4 选 1 下拉 | PASS | PREDEFINED_CHANNELS 4 个渠道 + `<select>` |
| C9 | PageInput.vue 含数字校验 | PASS | `<input type="number">` + min="0" |
| C10 | PageInput.vue 含生成报告按钮 | PASS | "开始智能分析" 按钮，generateReport() |
| C11 | PageInput.vue 含首次 API Key 配置 | PASS | showApiKeyModal + saveApiKey() |
| C12 | PageReport.vue 含加载状态 | PASS | store.setLoading() + isLoading.value + loading-overlay |
| C13 | PageReport.vue 含报告区块 | PASS | report-header、stats-grid、findings-list 等 |
| C14 | PageReport.vue 含保存到历史 | PASS | saveToHistory() |
| C15 | PageReport.vue 含下载按钮 | PASS | downloadReport() + header button |
| C16 | PageReport.vue 含对比下拉 | PASS | dropdown-compare + startCompare() |
| C17 | PageHistory.vue 含列表渲染 | PASS | v-for r in reports |
| C18 | PageHistory.vue 含查看/删除/勾选 | PASS | viewReport()、confirmDelete()、toggleSelect() |
| C19 | PageHistory.vue 含空状态 | PASS | empty-state 分支 |
| C20 | PageCompare.vue 含双标题 | PASS | comparison-titles + report1/report2 |
| C21 | PageCompare.vue 含指标对比 | PASS | comparison-metric 列表 |
| C22 | PageCompare.vue 含返回按钮 | PASS | btn-secondary 返回按钮 |
| D1 | 无旧名称残留 | PASS | 全局 grep 未发现 "1月营销活动分析"、"社交媒体专项" 等旧名称 |
| D2 | "营销活动分析报告" 出现 ≥3 次 | PASS | 出现 16 次，分布 deepseek.js、PageInput.vue、PageReport.vue、PageHistory.vue、PageCompare.vue、deepseek.test.js |
| D3 | CSS 变量定义并使用 | PASS | global.css 定义 --primary 等变量，PageCompare.vue 内联样式引用 var(--success) 等 |
| D4 | max-width: 140px 存在 | PASS | global.css:478 |
| E1 | npm run dev 可启动 | SKIP | 未实际启动 dev server |
| E2 | 页面正常渲染 | SKIP | 未启动 dev server |
| E3 | 4 个路由可切换 | SKIP | 未启动 dev server |
| E4 | 错误处理不白屏 | PASS | 代码审查确认所有页面有 error-message、empty-state 分支 |

---

## 如果 FAIL，详情如下

### 问题 1：storage.test.js - 3 个单元测试失败

**标准**：C.代码质量自检 / A.构建验证（test 必须全部通过）

**现象**：
1. `should handle localStorage errors gracefully` — 测试期望 `setData()` 在 QuotaExceededError 时返回 `false`，实际返回 `true`
   - 原因：`catch (e) { console.error(...); return false }` 在 try 块中 throw 异常时正常触发；但当 `localStorage.setItem` 被 monkey-patch 为直接 throw 时，try-catch 应该捕获。测试失败说明异常未被捕获。
   - 根因可能是 jsdom 环境下 `localStorage.setItem` 被 monkey-patch 后，异常不是 Error 类型，或被其他路径吞掉。

2. `should delete a report` — 测试期望删除后 remaining.length 为 0，实际为 2
   - 原因：`beforeEach` 只清理了 `domi-assistant` key，但 `addReport()` 在删除后调用 `setData()` → `getData()` → `getReports()` 的链路可能保留了之前测试的数据。

3. `should migrate old data structure` — 测试期望 `data.settings.apiKey === 'old-key'`（来自旧数据的 top-level `apiKey`），实际为空字符串
   - 原因：`migrate()` 函数通过 `{ ...defaultState, ...data, schemaVersion: SCHEMA_VERSION }` 进行合并，top-level `apiKey` 没有被映射到 `data.settings.apiKey`，所以迁移后 settings.apiKey 为默认值 `''`。
   - **这是代码缺陷**：迁移逻辑不完整，旧数据的 `apiKey` 字段没有被迁移到 `settings.apiKey`。

**位置**：
- `frontend/src/utils/storage.js:42-54`（setData 异常处理）
- `frontend/src/utils/storage.js:120-128`（deleteReport）
- `frontend/src/utils/storage.js:146-163`（migrate）
- `frontend/src/utils/storage.test.js:65-76`（错误处理测试）
- `frontend/src/utils/storage.test.js:147-157`（删除测试）
- `frontend/src/utils/storage.test.js:177-189`（迁移测试）

**修复建议**：
1. **迁移测试失败（代码缺陷）**：在 `migrate()` 中添加对旧 `apiKey` 字段的迁移：
   ```javascript
   if (data.apiKey !== undefined && !data.settings?.apiKey) {
     data.settings = data.settings || {};
     data.settings.apiKey = data.apiKey;
   }
   ```
2. **删除报告测试**：在 `beforeEach` 中清理所有可能的 key，或确保 `localStorage.removeItem` 正确隔离。
3. **错误处理测试**：检查 jsdom 环境下 monkey-patch 是否正确工作，考虑改用更可靠的方式模拟 QuotaExceededError。

---

### 问题 2：vitest 配置导致 2 个"失败套件"（.\_ AppleDouble 文件）

**标准**：A.构建验证（test 必须全部通过）

**现象**：`vitest.config.js` 的 `include: ['src/**/*.{test,spec}.{js,jsx}']` 配置了 `**` glob，macOS 的 `._` AppleDouble 文件（如 `._storage.test.js`、`._deepseek.test.js`）也被 vitest 当作测试文件尝试解析，导致：
```
Error: Failed to parse source for import analysis because the content contains invalid JS syntax.
```
虽然实际测试文件（storage.test.js、deepseek.test.js）的测试都正常运行，但这两个"失败套件"使整体结果不是全绿。

**位置**：`frontend/vitest.config.js:10`

**修复建议**：
1. 在 `include` 中排除 `._` 文件：`['src/**/[^_]*.{test,spec}.{js,jsx}']`
2. 或在 `.gitignore` 中确保 `._*` 文件不被提交
3. 或在 `vitest.config.js` 中添加 `exclude: ['**/._*']`

---

## 超出范围发现（不影响当前任务判定）

| # | 问题 | 所属模块 | 建议处理方式 |
|---|------|---------|------------|
| 1 | `index.html` 中 favicon 路径为 `/vite.svg`，而 `dist/` 中构建后为 `/domi-assistant/vite.svg`，不一致 | 运行时无影响（dev 时正常，prod 构建后 icon 加载失败） | 建议修改 `index.html` 为 `<link rel="icon" href="/domi-assistant/vite.svg" />` |
| 2 | `file-upload-area` 组件提示"即将实现"，实际功能是存根 | frontend/src/views/PageInput.vue:480-483 | 建议后续任务中完善文件上传功能 |
| 3 | `model: 'deepseek-v4-flash'` 不是标准的 DeepSeek 模型名（标准名为 `deepseek-chat`） | frontend/src/utils/storage.js:14 | 建议更改为正确的模型名 |

---

## 系统级经验

- **类型**：跨项目规范 / 测试隔离
- **问题摘要**：`migrate()` 版本迁移逻辑未处理 top-level 旧字段到 nested 新字段的映射，导致旧数据迁移后配置丢失
- **影响范围**：所有使用 storage.js 版本迁移模式的 Web 项目
- **建议规则**：在 harness-core 的前端存储规范中，要求迁移函数必须明确处理字段结构变化（top-level → nested object），并在测试中覆盖旧数据迁移路径

---

## 测试结果汇总

```
Test Files:  3 failed | 1 passed
   Tests:    3 failed | 21 passed (24 total)
```

- **storage.test.js**: 15 tests | 3 failed（迁移缺陷 + 隔离问题 + 错误处理）
- **deepseek.test.js**: 9 tests | 9 passed ✓
- **._storage.test.js**: 0 tests | 1 failed suite（AppleDouble 文件）
- **._deepseek.test.js**: 0 tests | 1 failed suite（AppleDouble 文件）
