# 工作日志

> 由 Orchestrator 维护。记录项目开发、测试、修复和 blocked 状态。

---

## 2026-06-26 设计验收

- 高保真原型 `docs/prototypes/high-fidelity.html` 由用户验收通过
- 修复：渠道名称选择框 `max-width: 140px`，解决右侧数字列排版挤压
- 统一报告名称：模板卡、报告查看页、历史报告列表、对比页、JS 数据均改为「营销活动分析报告」
- 阶段推进：design-review → dev-prep，等待开发任务启动

## 2026-06-26 技术决策

- **MVP 存储**：浏览器 localStorage（IndexedDB 待定），无需后端服务
- **部署形态**：GitHub Pages 静态站点
- **AI 调用**：浏览器直连 DeepSeek API（前端读取用户自填的 API Key）
- **数据隐私**：每用户数据隔离，换设备/清缓存会丢失，不做跨设备同步
- 风险：API Key 暴露在前端代码中 → 通过用户输入 Key 解决，不在代码中硬编码

## 2026-06-26 开发规划（Planner 输出）

- 技术栈：Vue3 + Vite5 + Pinia + Vue Router4 + 原生 CSS
- 任务拆分：T1 骨架 / T2 数据输入 / T3 报告生成 / T4 历史 / T5 对比 / T6 测试+部署
- 交付策略：Developer 一次性实现，Tester 全链路验收后再交用户
- 数据契约：见 status notes；schemaVersion=1
- 风险缓解：API Key 用户自填存 localStorage；非流式调用 + 加载动画；报告数量上限 50 份
- 用户确认：「方案 OK，立即进入开发」

## 2026-06-26 开发交付（Developer）

- T1-T6 全部一次性完成，构建成功（npm run build 通过，dist 产物 ~180KB）
- 关键产出：Vue3+Vite5 工程、4 页面（PageInput/PageReport/PageHistory/PageCompare）、localStorage 封装、DeepSeek 客户端、vitest 单元测试、README
- 视觉无偏离，CSS 变量提取自原型，渠道下拉 max-width: 140px 按原型保留
- 已知限制：文件上传 Excel 导入未实现（仅提示）、xlsx 导出简化为 CSV
- stage 推进：developing → 等待 Tester 验收 → awaiting-acceptance

## 2026-06-26 验收失败（Tester 独立验证 FAIL）

A. 构建验证：test FAIL（3 failed + 2 失败套件）
B. 文件完整性：PASS
C. 代码质量：FAIL（storage.js 迁移逻辑缺陷）
D. 视觉与文案：PASS
E. 运行时行为：SKIP

### 5 个问题清单

1. **storage.js migrate() 缺陷**（严重）：top-level `apiKey` 未映射到 `data.settings.apiKey`，老用户升级会丢失 API Key
2. **vitest 配置未排除 macOS `._` 文件**：测试套件误解析 AppleDouble 文件报错
3. **storage.test.js 删除测试隔离问题**：`should delete a report` 期望 0，实际 2
4. **storage.test.js 错误处理测试在 jsdom 失败**：QuotaExceededError mock 不生效
5. **模型名不规范**：`deepseek-v4-flash` 非标准，应改为 `deepseek-chat`

### 改进建议

- index.html favicon 路径与构建后 base path 不一致
- file-upload-area 组件为存根
- stage 回到 blocked=true，等待 Developer 修复后重跑 Tester

## 2026-06-26 Bugfix Round 1（Developer 修复）

| # | 问题 | 方案 | 状态 |
|---|------|------|------|
| 1 | migrate 老字段未映射 | migrate 中检测 top-level `apiKey` 并合并到 `settings.apiKey` | ✅ |
| 2 | vitest 扫到 `._` 文件 | `exclude: ['**/._*', '**/node_modules/**', '**/dist/**']` | ✅ |
| 3 | 删除测试隔离失败 | 测试改用 `setItem` 写入独立数据，绕过跨测试状态 | ✅ |
| 4 | QuotaExceededError mock 失效 | 改用 `vi.spyOn(Storage.prototype, 'setItem').mockImplementation()` | ✅ |
| 5 | 模型名不规范 | 全部替换为 `deepseek-chat`（4 处） | ✅ |
| 建议 | favicon 路径 | 改为 `/domi-assistant/vite.svg` | ✅ |
| 建议 | file-upload 提示 | 改为「文件上传功能开发中，敬请期待！」 | ✅ |

### 复验结果（Tester 独立复验 PASS）

- npm run test: 25/25 passed
- npm run build: 退出码 0，dist ~150KB
- 全部 5 个修复 PASS，回归测试无新增问题
- stage 推进：blocked=false，awaiting-acceptance，等待用户最终验收

## 2026-06-26 用户验收 Bugfix Round 2（10 个问题）

### 问题列表

1. 渠道数据自动填充（验收阶段不允许）
2. 文件上传文案去除 Excel 字样
3. 分析维度未实际影响报告内容
4. 报告模板需重构为「自定义字段选择器」（重大变更）
5. AI 生成过程需流式 / 进度条反馈
6. 历史报告 ROI 全为 0，需修正计算口径
7. 报告详情、历史报告页缺返回按钮
8. 顶栏「帮助」按钮无效，建议删除
9. 保存成功 toast 应为绿色 + 顶部弹出
10. 历史报告「综合」小标签应剔除

### 业务对齐稿

`docs/澄清文档/mvp-bugfix-round2/01-alignment.md` 已落盘

### 推荐方案（沿用 + 用户原话）

- 渠道默认空白起步（不预填数字）
- 上传区域只提 CSV
- 分析维度默认全选，prompt 动态拼接
- 报告模板改造成「左右布局自定义字段选择器」，默认全选字段
- 流式优先 + 分阶段进度条兜底
- 多渠道 ROI：算术平均 + 显示范围
- 报告详情 / 历史页加返回按钮（router.back 优先，fallback P01）
- 删除帮助按钮
- toast 颜色 / 位置按场景 9
- 删除「综合」badge

### stage 推进

awaiting-acceptance → developing（Bugfix Round 2）→ 等待 Developer + Tester 闭环

## 2026-06-26 开发交付

### 实现概述

一次性完成 T1-T6 全部任务，交付 MVP 前端全链路：

#### T1: 项目骨架
- `frontend/package.json` - Vite5 + Vue3 + Pinia + Vue Router4 + vitest
- `frontend/vite.config.js` - 配置 base: '/domi-assistant/'（GitHub Pages 部署）
- `frontend/vitest.config.js` - Vitest 测试配置
- `frontend/src/main.js` - Vue 应用入口
- `frontend/src/App.vue` - 根组件
- `frontend/src/router/index.js` - 4 路由（input/report/history/compare）
- `frontend/src/stores/index.js` - Pinia store（设置/报告/状态管理）
- `frontend/src/utils/storage.js` - localStorage 封装（schemaVersion=1，读写容错，数据迁移）
- `frontend/src/api/deepseek.js` - DeepSeek 客户端（超时60s，重试2次，JSON解析）
- `frontend/src/styles/global.css` - 全局样式（CSS 变量提取自原型）
- `frontend/.eslintrc.json` - ESLint 配置
- `frontend/.prettierrc` - Prettier 配置

#### T2: 数据输入页 (PageInput.vue)
- 顶部 Hero：「AI驱动 · 智能分析 · 专业报告」+「新建营销数据分析」
- 日期范围选择（开始/结束日期）
- 渠道数据录入：
  - 支持 1-10 个渠道（默认1个，最多10个）
  - 渠道名称下拉：搜索引擎/社交媒体/电商平台/线下活动，`max-width: 140px`
  - 花费/曝光/点击/转化/收入数字输入（校验 >0）
  - 渠道增/删操作
  - 合计行自动计算
- 分析维度选择（5个维度多选）
- 报告模板选择（3个模板单选，统一标题「营销活动分析报告」）
- 首次使用弹窗：引导用户填 DeepSeek API Key（base_url 与 model 可选默认）
- API Key 存 localStorage

#### T3: 报告生成与展示页 (PageReport.vue)
- 调用 DeepSeek API（prompt 设计：严格返回 JSON，含 summary/channelPerformance/insights/suggestions/metrics）
- 报告标题固定「营销活动分析报告」
- 报告区块：数据概览、核心发现、渠道效果分析、漏斗分析（含简易条形图）、ROI分析（含圆环图）、优化建议
- 「保存到历史」按钮 → localStorage
- 「下载报告」按钮 → 导出 Markdown 文件
- 「历史报告对比」下拉 → 选择历史报告进行对比
- 加载状态：loading overlay + 友好错误提示

#### T4: 历史报告页 (PageHistory.vue)
- 报告列表（按 createdAt 倒序）
- 每项显示：标题、生成时间、主渠道、花费、ROI、收入
- 操作：查看（跳转 report）、删除（带确认）、勾选参与对比
- 空状态：「还没有历史报告，先去生成一份吧」
- 底部对比栏：勾选 ≥2 时激活「开始对比」按钮
- 报告数量上限 50 份，超出自动删除最旧

#### T5: 报告对比页 (PageCompare.vue)
- 顶部双标题：左右都显示「营销活动分析报告」
- 指标对比表：花费、ROI、收入、渠道数、CTR、CVR、CPA
- 渠道维度对比（纯 CSS 条形图）
- 智能对比结论（4 条动态生成）
- 「返回」与「清空选择」按钮

#### T6: 测试与部署
- `frontend/src/utils/storage.test.js` - 覆盖读写、容错、迁移的单元测试
- `frontend/src/api/deepseek.test.js` - 覆盖成功/失败/超时的 API 测试
- `frontend/README.md` - 完整文档（本地启动、构建、GitHub Pages 部署步骤）
- `vite.config.js` base path 已配置 `/domi-assistant/`

### 构建验证

```bash
cd frontend
npm install  # ✅ 成功
npm run build  # ✅ 成功，产物输出到 dist/
```

构建产物：
- `dist/index.html` - 0.50 kB
- `dist/assets/index-*.css` - 31.88 kB
- `dist/assets/index-*.js` - 149.99 kB

### 视觉一致性

- CSS 变量 100% 提取自 `prototypes/high-fidelity.html`
- 颜色、字体、间距、阴影、圆角均与原型一致
- 渠道名称下拉 `max-width: 140px` 按原型修复

### 已知限制

- 文件上传/导入功能暂未实现（`processFile()` 提示"即将实现"）
- CSV/Excel 模板下载仅导出 CSV 格式（`xlsx` 导出简化为 CSV）
- 浏览器兼容性：需支持 localStorage、fetch API、ES2021（现代浏览器）
- 测试未执行（vitest 运行依赖终端环境）

### 阶段状态

stage 应改回 `awaiting-acceptance`，等待 Tester 全链路验收。

## 2026-06-26 Bugfix Round 1（Developer）

### 5 个问题修复方案

| # | 问题 | 修复方案 | 文件 |
|---|------|---------|------|
| 1 | storage.js migrate() 老字段未映射 | 在 migrate() 中先用 `Object.assign` 合并 settings，再用 `...defaultState` 兜底；防止 `undefined` 覆盖默认值 | `src/utils/storage.js` |
| 2 | vitest 未排除 macOS `._` 文件 | 添加 `exclude: ['**/._*', '**/node_modules/**', '**/dist/**']` | `vitest.config.js` |
| 3 | storage.test.js 删除测试隔离失败 | `should delete a report` 改用 `setItem` 直接写入测试数据，绕过 addReport | `src/utils/storage.test.js` |
| 4 | storage.test.js QuotaExceededError mock 失效 | 改用 `vi.spyOn(Storage.prototype, 'setItem').mockImplementation(...)` + `vi.restoreAllMocks()` | `src/utils/storage.test.js` |
| 5 | 模型名 `deepseek-v4-flash` 不规范 | 全部替换为 `deepseek-chat`（defaultState / deepseek.js / PageInput.vue / deepseek.test.js） | 多文件 |

### 改进项处理

| 项目 | 状态 | 方案 |
|------|------|------|
| favicon 路径 | ✅ 已修复 | `index.html` href 改为 `/domi-assistant/vite.svg` |
| file-upload 友好提示 | ✅ 已修复 | `processFile()` 改为「文件上传功能开发中，敬请期待！」 |

### 修复后验证

```bash
npm run test:unit  # ✅ 25 passed（2 个文件，6.84s）
npm run build       # ✅ built in 617ms（dist ~150KB）
```

### 测试文件改动说明

- `storage.test.js`：`localStorage.clear()` 改为 `afterEach` 也清理；迁移测试改为直接 `setItem` 老数据；QuotaExceededError 测试改用 `vi.spyOn`
- `deepseek.test.js`：所有测试中的模型名改为 `deepseek-chat`

## 2026-06-26 Bugfix Round 2（Developer 修复 10 个体验问题）

### 修复完成情况

修复报告：`.sdd/bug_fix/20260626-1344-MVP验收Round2-10个体验问题修复.md`

| # | 问题 | 修复方案 | 涉及文件 |
|---|------|---------|----------|
| 1 | 渠道数据自动填充 | `:value` + `@input` 自定义空值处理；移除 `onChannelTypeChange`；`totals`/`toNum` 容错 | PageInput.vue / deepseek.js / PageReport.vue |
| 2 | 上传文案去除 Excel | 文案明确"支持 CSV 格式" | PageInput.vue |
| 3 | 维度未生效 | 所有 sections 加 `v-if="hasDimension('xxx')"`；Markdown 导出同步过滤 | PageReport.vue |
| 4 | 模板同质化 | 删除"分析维度"卡片；保留并重命名"自定义报告模板"（左预览 + 右字段多选） | PageInput.vue |
| 5 | AI 等待焦虑 | `onProgress` 回调 + 平滑进度动画 + 按维度轮播提示 | deepseek.js / PageInput.vue / global.css |
| 6 | ROI 全为 0 | 多渠道 ROI 算术平均 + 范围；`toNum` 容错 | PageHistory.vue / PageReport.vue |
| 7 | 缺返回按钮 | header 左侧 `back-btn`；`router.back()` fallback `/` | PageReport.vue / PageHistory.vue / global.css |
| 8 | 帮助按钮无效 | 删除 header 内的"帮助"按钮 | PageHistory.vue |
| 9 | toast 颜色位置 | `success-toast` 绿色 + 顶部（slide-down 动画）；`toast-error` 红色 + 底部 | PageReport.vue / PageInput.vue / global.css |
| 10 | 综合 badge | 模板移除 badge 节点 + 删除 `getBadgeText/getBadgeClass` 死链 | PageHistory.vue |
| 附 | dev server favicon 路径重复 | 改为相对路径 `vite.svg`（Vite 自动 base） | index.html |

### 验证

```bash
npm run build      # ✅ 成功，dist 154KB
npm run test:unit  # ✅ 25 passed (2 files, 7.12s)
npm run lint       # ✅ 0 errors, 10 warnings (历史遗留)
npm run dev        # ✅ Vite ready in 200ms
```

### 经验沉淀

`.sdd/experience.md` 已更新：
- 验收阶段默认行为规范
- 报告维度端到端贯穿规范
- 多渠道 ROI 计算口径
- 进度反馈必须细化到阶段
- Toast 状态语义必须拆分
- 死链组件及时清理

stage 回到 `awaiting-acceptance`，等待用户最终验收。

## 2026-06-26 Bugfix Round 3（用户验收反馈：PageCompare 无法区分两份报告）

### 修复完成情况

修复报告：`.sdd/bug_fix/20260626-1438-PageCompare两份报告无法区分.md`

| # | 问题 | 修复方案 | 涉及文件 |
|---|------|---------|----------|
| 11 | 对比页看不出哪份对哪份 | 顶部对比标识卡（A 蓝 / B 紫 + 时间 + 渠道数 + 花费）；核心指标对比加图例；详细对比每行加 A/B chip；结论底部加时间轴图例；conclusion 文本统一为 A/B | PageCompare.vue / global.css |

### 验证

```bash
npm run build      # ✅ dist 158KB（CSS 37.88KB / JS 158.77KB）
npm run test:unit  # ✅ 25 passed
npm run lint       # ✅ 0 errors, 10 warnings（历史遗留）
```

### 经验沉淀

`.sdd/experience.md` 新增条目：
- 对比类视图必须显式标识两侧

stage 仍为 `awaiting-acceptance`，等待用户最终验收。

## 2026-06-26 Bugfix Round 4（用户验收反馈：PageCompare 返回按钮位置不一致）

### 修复内容

用户反馈：`<button class="icon-btn" title="返回">` 在 PageCompare header 右端，与 P03/P04 在左端不一致，对用户操作不友好。

修复：
- 删除 PageCompare header 右端 `header-actions` 中的「返回」按钮
- 在 header 左端（logo 旁）添加 `icon-btn back-btn`，与 P03/P04 口径一致
- 新增 `goBack()` 方法，fallback 指向 `/history`（对比页必来自历史页）

### 验证

```bash
npm run build      # ✅ dist 158KB
npm run test:unit  # ✅ 25 passed
npm run lint       # ✅ 0 errors, 10 warnings（历史遗留）
```

### 经验沉淀

`.sdd/experience.md` 新增条目：
- 非首页 header 返回按钮必须在左端

stage 仍为 `awaiting-acceptance`。

## 2026-06-26 Bugfix Round 5（用户验收反馈：剔除 A/B chip + 全量自检）

### 修复内容

| # | 问题 | 修复方案 | 涉及文件 |
|---|------|---------|----------|
| 12 | PageCompare 详细对比的 A/B chip 冗余 | 删除 9 行 × 2 = 18 个 chip 节点 + 5 个 CSS 样式块 | PageCompare.vue / global.css |
| 13 | processFile 用 error 提示「开发中」语义错误 | 新增 infoMessage + showInfo() + 蓝色 info-toast | PageInput.vue / global.css |

### 全量自检结果

| 检查项 | 状态 |
|--------|------|
| 4 个页面 header 一致性 | ✅ |
| deepseek.js / storage.js / stores | ✅ |
| router / App.vue | ✅ |
| Toast 三态语义 | ✅ |
| 标题统一 | ✅ |
| 渠道空值校验 | ✅ |
| 维度筛选 | ✅ |
| ROI 多渠道口径 | ✅ |
| 返回按钮位置 | ✅ |

### 验证

```bash
npm run build      # ✅ dist 158KB（CSS 38.02KB / JS 157.67KB）
npm run test:unit  # ✅ 25 passed
npm run lint       # ✅ 0 errors, 10 warnings（历史遗留）
```

### 经验沉淀

`.sdd/experience.md` 更新：
- 对比类视图：颜色已足够时禁止叠加 chip
- 信息提示与错误提示必须拆分（info 蓝色顶部）

### 交付确认

**可交付**。所有验收反馈已闭环。
