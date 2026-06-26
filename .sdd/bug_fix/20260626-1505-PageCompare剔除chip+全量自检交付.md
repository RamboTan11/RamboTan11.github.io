# Bugfix Round 5：剔除 A/B chip + 全量自检交付确认

## 用户原话

> DOM Path: ... `<span class="compare-value-chip compare-chip-a">A</span>` / `<span class="compare-value-chip compare-chip-b">B</span>`
> 对比报告页的数据这里，这个组价可以剔除掉的，因为数据字体本身就不同颜色了，是可以看出具体数据对应哪份报告的，所以可以剔除掉这个组件。
>
> 另外请再次检查是否还存在其它问题，如果没问题，我就先这样交付出去了

## 经验回查

- 相关经验：「对比类视图必须显式标识两侧」（Round 3 新增）指出 metric value 应该有侧别 chip
- 重复犯错原因：用户实测后反馈"颜色已足够辨识，chip 是冗余"——说明 Round 3 的"双标识（颜色+文字）"在对比页这种场景下过度设计了

## 问题分析

### 直接原因 / 根本原因

| 问题 | 直接原因 | 根本原因 |
|------|---------|---------|
| A/B chip 多余 | Round 3 在每个 metric value 前加了 18×18 的 A/B 方块 chip | 过度设计：左侧蓝 + 右侧紫已经足以辨识，"颜色+文字双标识"在数字密集场景下显得重复 |
| 自检发现 processFile 用 error 提示「开发中」 | `showError` 弹红色 toast 但语义是「开发中」而非「错误」 | 缺少「信息提示」独立语义（info/info-toast） |

## 修复方案

### 修改文件清单

| # | 文件 | 修改 |
|---|------|------|
| 1 | `src/views/PageCompare.vue` | 删除详细对比 9 行 × 2 = 18 个 `compare-value-chip` 节点 |
| 2 | `src/styles/global.css` | 删除 `.compare-value-chip` / `.compare-chip-a` / `.compare-chip-b` / `.compare-value-a` / `.compare-value-b` 5 个样式块 |
| 3 | `src/views/PageInput.vue` | 新增 `infoMessage` ref + `showInfo()` 函数；`processFile` 改用 `showInfo` 蓝色顶部 info-toast；新增 info-toast UI 节点 |
| 4 | `src/styles/global.css` | 新增 `.info-toast` / `.info-toast-icon` / `.info-toast-text` 样式（蓝色顶部） |

### 关键代码片段

#### 删除 chip（PageCompare.vue 9 行 × 2 = 18 处）

```vue
<!-- 删除前 -->
<span class="comparison-metric-value compare-value-a">
  <span class="compare-value-chip compare-chip-a">A</span>
  ¥{{ formatNumber(getTotalSpend(report1)) }}
</span>

<!-- 删除后 -->
<span class="comparison-metric-value compare-value-a">
  ¥{{ formatNumber(getTotalSpend(report1)) }}
</span>
```

`.comparison-metric-value:first-child`（蓝） / `:last-child`（紫）的 CSS 规则保留，颜色仍然标识侧别。

#### 信息提示（PageInput.vue 新增）

```js
function processFile(file) {
  // 文件上传功能开发中：使用 info 提示（蓝色），不是 error
  showInfo('文件上传功能开发中，敬请期待！请暂时手动输入数据')
}

function showInfo(msg) {
  infoMessage.value = msg
  errorMessage.value = ''
  setTimeout(() => {
    infoMessage.value = ''
  }, 5000)
}
```

```vue
<div v-if="infoMessage" class="info-toast">
  <span class="info-toast-icon">ⓘ</span>
  <span class="info-toast-text">{{ infoMessage }}</span>
  <button class="toast-close toast-close-light" @click="infoMessage = ''">关闭</button>
</div>
```

## 全量自检（用户要求）

### 4 页面 header 检查

| 页面 | 左端 | 右端 | 状态 |
|------|------|------|------|
| P01 输入页 | logo | 历史按钮 | ✅ |
| P03 报告详情 | back-btn + logo | 历史+新建+导出 | ✅ |
| P04 历史报告 | back-btn + logo | 新建（帮助按钮已删） | ✅ |
| P05 对比页 | back-btn + logo | 无 | ✅ |

### 核心功能完整性

| 模块 | 状态 | 备注 |
|------|------|------|
| 渠道数据录入 | ✅ | placeholder 仅提示，无预填；空白校验严格 |
| 文件上传 | ⚠️ | 「开发中」状态保留，本轮新增蓝色 info toast 区分语义 |
| 分析维度 | ✅ | 7 维度全字段化默认勾选；按 `hasDimension` 控制渲染 |
| 自定义报告模板 | ✅ | 左右布局（左预览 + 右字段多选） |
| AI 生成 | ✅ | onProgress 回调 + 平滑进度 + 维度轮播提示 |
| 报告保存 | ✅ | 绿色 toast 顶部；保存成功/失败语义区分 |
| 报告下载 | ✅ | Markdown 导出，按维度过滤 |
| 历史报告 | ✅ | 多渠道 ROI 算术平均 + 范围；元信息含渠道数 |
| 报告对比 | ✅ | A 蓝 / B 紫对比标识卡 + 时间轴图例 |
| 返回按钮 | ✅ | 全部左端，与 P03/P04/P05 口径一致 |

### 视觉/口径一致性

| 项目 | 状态 | 备注 |
|------|------|------|
| 标题统一「营销活动分析报告」 | ✅ | 4 处全部统一 |
| 文案剔除 Excel | ✅ | 已剔除 |
| Toast 状态语义 | ✅ | success/error/info 三态拆分 |
| 颜色变量 | ✅ | primary 蓝 / accent 紫 |
| 多渠道 ROI 口径 | ✅ | 列表+详情页一致（算术平均） |

### 终端验证

```bash
npm run build      # ✅ dist 158KB（CSS 38.02KB / JS 157.67KB）
npm run test:unit  # ✅ 25 passed
npm run lint       # ✅ 0 errors, 10 warnings（历史遗留）
```

## experience.md 更新

- 强化「对比类视图必须显式标识两侧」：补充"颜色已足够辨识时，无需叠加 chip"
- 新增「信息提示与错误提示必须拆分」：info（蓝色顶部）/ error（红色底部）/ success（绿色顶部）

## 交付清单

### 修改文件（本轮）

| 文件 | 行数变化 | 说明 |
|------|---------|------|
| `src/views/PageCompare.vue` | -18 行（删除 chip） | 详细对比简化 |
| `src/styles/global.css` | -20 行 / +20 行 | 删除 chip 样式 / 新增 info-toast 样式 |
| `src/views/PageInput.vue` | +20 行 | 新增 infoMessage / showInfo / info-toast UI |

### 累积修复（5 轮）

| Round | 数量 | 主要内容 |
|-------|------|---------|
| Round 1 | 5 | storage 迁移、vitest 配置、模型名、QuotaExceeded mock、favicon |
| Round 2 | 10 | 渠道空值、维度生效、模板自定义、AI 进度、ROI 口径、返回按钮、toast、badge |
| Round 3 | 1 | PageCompare 区分两份报告（标识卡 + 时间轴） |
| Round 4 | 1 | PageCompare 返回按钮位置统一到左端 |
| Round 5 | 2 | PageCompare 剔除冗余 A/B chip + PageInput info toast |

### 已知限制（不在验收范围）

1. 文件上传功能未实现：用户验收已确认，仅保留「开发中」蓝色提示
2. DeepSeek 流式调用未启用：当前用 `stream: false` + onProgress 兜底
3. xlsx 导出简化为 csv：PRD 已说明

stage: `awaiting-acceptance` → **可交付**