# 多米AI营销助手 - 接口契约

> 项目：多米AI营销助手  
> 版本：V1.0.1  
> 日期：2026-06-26  
> 适用范围：MVP 前端 + DeepSeek 直连

> 本项目 MVP 无独立后端服务，本文件记录前端侧所有契约：
> - DeepSeek 直连请求/响应契约
> - 前端模块间契约（CSV 解析、store 结构）

---

## § A.1 CSV 解析契约（V1.0.1 增量）

### A.1.1 输入

| 项 | 类型 | 说明 |
|----|------|------|
| `file` | `File` | 用户拖拽或选择的 CSV 文件 |
| 编码 | string | 优先 UTF-8 BOM；fallback UTF-8 |
| 表头 | required | 首行；支持中英文混排 |

**表头字段映射**（大小写不敏感、去空格）：

| 标准字段 | 接受的 CSV 表头（任一） | 必填 |
|---------|----------------------|------|
| `name` | `Channel` / `渠道名称` / `渠道` | ✅ |
| `spend` | `Spend` / `花费` / `花费(元)` | ✅ |
| `impressions` | `Impressions` / `曝光量` | ✅ |
| `clicks` | `Clicks` / `点击量` | ✅ |
| `conversions` | `Conversions` / `转化数` | ✅ |
| `revenue` | `Revenue` / `收入` / `收入(元)` | ✅ |

**硬约束**：
- 文件大小 ≤ 2 MB
- 数据行 ≤ 200
- 单文件上传

### A.1.2 输出

```typescript
interface CsvParseSuccess {
  ok: true
  rows: Array<{
    name: string            // 已规范化为 PREDEFINED_CHANNELS 名称之一；不在枚举中则保留原值
    spend: number
    impressions: number
    clicks: number
    conversions: number
    revenue: number
  }>
  skipped: Array<{
    rowNumber: number       // 数据行号（不含表头）
    raw: string[]           // 原始列值
    reason: string          // 跳过原因：MISSING_NAME / NON_NUMERIC / NEGATIVE_ZERO / CHANNEL_NOT_ALLOWED
  }>
  stats: {
    total: number           // 总数据行数
    valid: number           // 有效行数
    skipped: number         // 跳过行数
  }
}

interface CsvParseFailure {
  ok: false
  reason: 'FILE_TOO_LARGE' | 'TOO_MANY_ROWS' | 'EMPTY_FILE' | 'MISSING_HEADER' | 'INVALID_HEADER' | 'PARSE_ERROR'
  message: string
}
```

### A.1.3 合并语义

**upsert 规则**：解析出的 `rows` 按 `name` 与现有 `formData.channels` 对齐：
- 同名 → **覆盖**该行所有数值字段
- 异名 → **追加**为新行（追加在现有行之后）
- 解析结果中的有效行才会触发合并；跳过行不影响现有数据

**契约保证**：
- 函数为**纯函数**：不修改入参对象，返回新数组
- 不抛异常到 UI：所有错误通过返回值 `ok:false` 或 `skipped[]` 表达
- 函数名：`parseChannelsCsv(file) -> Promise<CsvParseSuccess | CsvParseFailure>`

### A.1.4 UI 反馈契约

| 场景 | UI 反馈 | Toast 类型 |
|------|---------|----------|
| 文件过大 / 行数过多 / 格式错 | 单行红色错误条 | error（底部红色） |
| 全部行被跳过 | 「全部 X 行均无效，请检查模板」 | info（顶部蓝色） |
| 部分跳过 | 弹窗列出成功行/跳过行明细，提供「确定」关闭 | info（顶部蓝色） |
| 全部成功 | 弹窗「成功导入 X 行渠道数据」+「继续填表」按钮 | info（顶部蓝色） |

---

## § B DeepSeek API 契约（已有，V1.0）

参考 `docs/deepseek-api-docs.md`，前端直接调用：
- Endpoint: `${baseUrl}/chat/completions`
- Auth: `Authorization: Bearer ${apiKey}`
- 请求模型：`deepseek-chat`
- 流式响应：`stream: true`

前端封装位于 `frontend/src/api/deepseek.js`，调用方式见 `frontend/src/views/PageInput.vue`。
