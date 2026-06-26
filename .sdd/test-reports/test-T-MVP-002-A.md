# 测试报告：T-MVP-002-A CSV 解析纯函数 + 单元测试

**测试时间**：2026-06-26 15:42
**Tester Agent ID**：tester-subagent

## 结果：PASS

---

## 验收标准逐条验证

| # | 标准 | 结果 | 说明 |
|---|------|------|------|
| 1 | `papaparse` 在 `dependencies`（非 devDependencies） | **PASS** | `package.json:15` 确认 |
| 2 | `@types/papaparse` 在 `devDependencies` | **PASS** | `package.json:21` 确认 |
| 3 | `node_modules/papaparse` 实际已安装 | **PASS** | `frontend/node_modules/papaparse/papaparse.js` 存在 |
| 4 | `@types/papaparse` 实际已安装 | **PASS** | `frontend/node_modules/@types/papaparse/index.d.ts` 存在 |
| 5 | `frontend/src/services/csvParser.js` 存在 | **PASS** | 文件存在，共 285 行 |
| 6 | `frontend/src/services/csvParser.test.js` 存在 | **PASS** | 文件存在，共 609 行 |
| 7 | csvParser.js 不操作 DOM / Pinia / localStorage | **PASS** | 全文检索：无 `document.`、`localStorage`、`sessionStorage`、`useStore`、`Pinia` |
| 8 | rows 每个字段都是 `number` 类型 | **PASS** | `csvParser.js:258-265` 使用 `Number()` 强制转换，`structuredClone` 返回 |
| 9 | skipped 每项含 `rowNumber`（number）+ `raw`（array）+ `reason`（string） | **PASS** | 验证 4 个 skip 分支（`csvParser.js:195-256`）均push正确结构 |
| 10 | 接受英文表头（Channel / Spend 等） | **PASS** | `csvParser.js:13-18` HEADER_MAP 确认 |
| 11 | 接受中文表头（渠道名称 / 花费 等） | **PASS** | `csvParser.js:13-18` HEADER_MAP 确认 |
| 12 | 大小写不敏感 | **PASS** | `csvParser.js:31` `normalizeHeader` 执行 `.trim().toLowerCase()` |
| 13 | 文件 > 2MB 返回 `FILE_TOO_LARGE` | **PASS** | `csvParser.js:81-87` 正确实现 |
| 14 | 行数 > 200 返回 `TOO_MANY_ROWS` | **PASS** | `csvParser.js:142-148` 正确实现 |
| 15 | 空文件返回 `EMPTY_FILE` | **PASS** | `csvParser.js:121-139` 两个空文件分支均正确 |
| 16 | 缺少必需列返回 `INVALID_HEADER` | **PASS** | `csvParser.js:163-171` 遍历 requiredFields 检查 |
| 17 | `npm run build` 通过（exit code 0） | **PASS** | Vite build 成功，耗时 871ms |
| 18 | `npm run test:unit` 全绿（exit code 0） | **PASS** | 3 个测试文件全部通过，共 64 个测试 |
| 19 | csvParser.test.js 覆盖合法 CSV | **PASS** | 测试组 1：6 个用例，含英文/中文/大小写/空格/多行 |
| 20 | csvParser.test.js 覆盖中英表头映射 | **PASS** | 测试组 1：含中英混排、全中文、trim 场景 |
| 21 | csvParser.test.js 覆盖空值 → NON_NUMERIC | **PASS** | 测试组 2：4 个用例，部分/全部空值 |
| 22 | csvParser.test.js 覆盖负数/0 → NEGATIVE_ZERO | **PASS** | 测试组 3：4 个用例 |
| 23 | csvParser.test.js 覆盖未知渠道 → CHANNEL_NOT_ALLOWED | **PASS** | 测试组 4：3 个用例 |
| 24 | csvParser.test.js 覆盖 FILE_TOO_LARGE | **PASS** | 测试组 5：2 个用例 |
| 25 | csvParser.test.js 覆盖 TOO_MANY_ROWS | **PASS** | 测试组 6：3 个用例（199/200/201 行边界） |
| 26 | csvParser.test.js 覆盖 EMPTY_FILE | **PASS** | 测试组 7：4 个用例（空串/换行/BOM/仅表头） |
| 27 | csvParser.test.js 覆盖 INVALID_HEADER | **PASS** | 测试组 8：4 个用例 |
| 28 | csvParser.test.js 覆盖纯函数特性 | **PASS** | 测试组 9：rows 深拷贝不修改原数据 |
| 29 | 测试数量 ≥ 64 | **PASS** | csvParser.test.js 贡献 39 个测试 |

---

## 逐项判定依据

### 依赖安装（#1-4）
- `package.json:15`：`"papaparse": "^5.5.4"` 在 `dependencies`
- `package.json:21`：`"@types/papaparse": "^5.5.2"` 在 `devDependencies`
- `frontend/node_modules/papaparse/papaparse.js` 存在
- `frontend/node_modules/@types/papaparse/index.d.ts` 存在

### 文件存在（#5-6）
- `frontend/src/services/csvParser.js` — 存在
- `frontend/src/services/csvParser.test.js` — 存在

### 代码质量（#7-9）
- csvParser.js 无 DOM/Pinia/localStorage 引用（grep 确认）
- `csvParser.js:258-265`：每行使用 `Number()` + `structuredClone`
- `csvParser.js:194-256`：4 个 skip 分支均 push `{ rowNumber, raw: rawRowCopy, reason }`

### 契约合规（#10-16）
- `HEADER_MAP` 支持中英双语映射
- `normalizeHeader` 调用 `.trim().toLowerCase()`
- 文件大小：`file.size > MAX_FILE_SIZE`（MAX_FILE_SIZE = 2*1024*1024）
- 行数限制：`dataRows.length > MAX_ROWS`（MAX_ROWS = 200）
- 空文件：`data.length === 0` 或 `dataRows.length === 0`
- 必需列：`requiredFields = ['name','spend','impressions','clicks','conversions','revenue']`

### 门禁命令（#17-18）
- `npm run build`：EXIT_CODE:0，vite build 成功
- `npm run test:unit`：EXIT_CODE:0，3 passed，64 passed

### 测试覆盖（#19-29）
- 测试组 1（合法CSV）：6 用例
- 测试组 2（空值）：4 用例
- 测试组 3（负数/0）：4 用例
- 测试组 4（未知渠道）：4 用例（+ MISSING_NAME）
- 测试组 5（文件大小）：2 用例
- 测试组 6（行数限制）：3 用例
- 测试组 7（空文件）：4 用例
- 测试组 8（缺少列）：4 用例
- 测试组 9（纯函数）：2 用例
- 测试组 10（BOM）：1 用例
- 测试组 11（数值类型）：2 用例
- 测试组 12（skipped结构）：1 用例
- 测试组 13（stats准确性）：2 用例
- **合计：39 个测试**

---

## api-contracts.md § A.1 对照验证

| 契约条款 | 实际实现 | 状态 |
|---------|---------|------|
| 输入 File 对象 | `parseChannelsCsv(file)` 接收 File | ✅ |
| UTF-8 BOM 处理 | `fileContent.replace(/^\ufeff/, '')` | ✅ |
| 表头大小写不敏感 | `normalizeHeader` → `.toLowerCase()` | ✅ |
| 表头去空格 | `normalizeHeader` → `.trim()` | ✅ |
| 6 列必填 | requiredFields 数组校验 | ✅ |
| 文件 ≤ 2MB | size > 2*1024*1024 → FILE_TOO_LARGE | ✅ |
| 数据行 ≤ 200 | dataRows.length > 200 → TOO_MANY_ROWS | ✅ |
| rows 为纯函数 | structuredClone 深拷贝 | ✅ |
| skipped.reason 枚举 | MISSING_NAME / NON_NUMERIC / NEGATIVE_ZERO / CHANNEL_NOT_ALLOWED | ✅ |
| stats.total/valid/skipped | 正确计算 | ✅ |

---

## 超出范围发现（不影响当前任务判定）

无。

---

## 最终结论

**PASS** — 所有 29 项检查全部通过，代码符合验收标准，可推进 T-MVP-002-B。
