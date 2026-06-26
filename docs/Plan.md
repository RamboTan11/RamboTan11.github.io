# 多米AI营销助手 - 开发计划（Plan）

> 项目：多米AI营销助手  
> 版本：V1.0 MVP  
> 日期：2026-06-26  
> 当前阶段：MVP 验收通过 → 修整阶段

Plan.md 是开发进度的唯一权威文件。所有任务以本文件 + `.sdd/tasks.json` 为准。

---

## 一、里程碑总览

| 里程碑 | 内容 | 状态 |
|--------|------|------|
| M0 项目初始化 | Harness 注册、PRD 锁定、RunTime 确认 | ✅ done |
| M1 MVP 前端 | Vite + Vue3 + Pinia + Pinia，3 页流转 + 维度/模板 + DeepSeek 调用 | ✅ done |
| M2 MVP 验收 Round 1 | 5 个修复点（storage 迁移、vitest 排除 `._`、模型名等） | ✅ done |
| M3 MVP 验收 Round 2 | 10 个体验问题修复（默认值、维度贯穿、ROI 口径、Toast 拆分、返回按钮、模板下载整合等） | ✅ done |
| M4 修整：CSV 文件上传 | F-01-02 真实落地（CSV → 渠道数据 upsert） | 🟡 in-progress |

---

## 二、外部依赖与配置

| 依赖 | 配置项 | 值/状态 | 来源 | Tester 权限 |
|------|-------|---------|------|------------|
| DeepSeek API | DEEPSEEK_API_KEY | 用户自填，存 localStorage | 用户 | 用户自验 |
| DeepSeek API | DEEPSEEK_BASE_URL | `https://api.deepseek.com` | 默认 | 用户自验 |
| DeepSeek API | DEEPSEEK_MODEL | `deepseek-chat` | 默认 | 用户自验 |
| Papaparse | npm 包 | 纯前端解析库 | npm registry | N/A（纯前端） |
| Vite 代理 | `/api` 路径 | 后端（本项目无后端，跳过） | config | N/A |

> 当前 MVP 无后端服务，所有 API 调用直连 DeepSeek。M4 CSV 上传纯前端实现，不引入新外部依赖。

---

## 三、MVP 前端架构概览

```
frontend/src/
├── views/
│   ├── PageInput.vue        # P01 数据输入与分析配置
│   ├── PageReport.vue       # P02/P03 报告概览 + 详情（单文件双 view）
│   ├── PageHistory.vue      # 历史报告列表
│   └── PageCompare.vue      # 报告对比
├── stores/
│   └── index.js             # Pinia 主 store（reports / settings / currentReport）
├── api/
│   └── deepseek.js          # DeepSeek 直连（含流式 onProgress）
├── router/
│   └── index.js
├── styles/
│   └── global.css
├── App.vue
└── main.js
```

关键技术决策：
- **前端直连 DeepSeek**：API Key 存 localStorage，用户自管
- **会话存储**：localStorage（reports 列表）+ reactive（当前 report）
- **流式响应**：`fetch` + ReadableStream，按 `onProgress(pct, text)` 上报
- **进度条**：4 阶段（准备→调用→解析→渲染），平滑爬升 + 维度轮播

---

## 四、当前进行中任务

### X.1 [M4] F-01-02 CSV 文件上传落地

**背景**：MVP 阶段 PageInput.vue 的上传区是文案占位（点上传仅弹 info「开发中」）。当前修整要让它真正可用：拖拽/选择 CSV → 解析 → 按「渠道名 upsert」合并到现有渠道数据表。

**功能边界**：
- 只支持 CSV（UTF-8 / UTF-8 BOM），不支持 Excel
- 单次文件大小 ≤ 2MB，行数 ≤ 200
- 解析后按 `channel name` upsert：同名覆盖该行数值，异名追加新行
- 非法行（缺字段、数值非法）跳过 + 报告中列出，但不阻塞有效行导入
- 上传成功后弹窗展示「成功 X 行 / 跳过 Y 行」摘要
- 不跳转页面，由用户继续走原流程

**关联文档**：
- 契约：`docs/api-contracts.md` § A.1
- PRD 增量：`docs/PRD.md` F-01-02 + 变更记录 V1.0.1
- 任务骨架：`.sdd/tasks.json` T-MVP-002

**影响范围**：
- 新增 `frontend/src/services/csvParser.js`（纯函数 + papaparse）
- 修改 `frontend/src/views/PageInput.vue`（替换 processFile）
- 新增 `frontend/src/services/csvParser.test.js`（vitest 单元测试）
- 修改 `frontend/package.json`（新增 papaparse + @types/papaparse）
- 检查 `frontend/vitest.config.js`（必须排除 `._*`，项目经验强制）

**验收标准**：
- vitest 全绿，至少覆盖：合法 CSV、中英表头映射、空值、数值非法、upsert 合并、文件大小/行数超限
- `npm run build` 通过
- `npm run dev` 实际体验：上传模板生成的 CSV → 渠道表正确变化 → 摘要弹窗显示 → 走原分析流程通过

**避坑规则（已命中项目经验）**：
- 数字字段空值/非法必须显式拒绝（验收阶段默认行为规范）
- 成功用 info toast 顶部蓝色 / 失败用 error toast 底部红色（Toast 状态语义拆分）
- 进度阶段细分到「读取 → 解析 → 合并 → 完成」（进度反馈必须细化到阶段）
- vitest 必须排除 `._*`（macOS AppleDouble 文件）

---

## 五、后续规划（V2 候选）

| 候选 | 价值 | 备注 |
|------|------|------|
| Excel (.xlsx) 支持 | 扩展用户群 | 等 V1.0.1 验收通过后再评估 |
| 报告 PDF/Markdown 导出 | 增加交付便利 | 涉及文档转换库 |
| 历史报告管理 UI 升级 | 多报告用户场景 | 当前 PageHistory 已可用 |
| 异常预警 | 主动发现问题 | 需要规则引擎 |
