<template>
  <div class="page-input">
    <header class="app-header">
      <div class="logo">
        <div class="logo-icon">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <span class="logo-text">多米AI营销助手</span>
      </div>
      <div class="header-actions">
        <button
          class="icon-btn"
          title="历史报告"
          @click="$router.push('/history')"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
            />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </button>
      </div>
    </header>

    <main class="app-layout">
      <div class="hero">
        <div class="hero-badge">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          AI驱动 · 智能分析 · 专业报告
        </div>
        <h1>新建营销数据分析</h1>
        <p>输入营销数据，AI将自动生成专业的分析报告</p>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-icon">
            📊
          </div>
          <h2 class="card-title">
            营销数据输入
          </h2>
          <span class="card-subtitle">必填</span>
        </div>

        <!-- Date Range -->
        <div
          class="form-row"
          style="margin-bottom: 16px;"
        >
          <div class="form-group">
            <label class="form-label">开始日期</label>
            <input
              v-model="formData.startDate"
              type="date"
              class="form-input"
            >
          </div>
          <div class="form-group">
            <label class="form-label">结束日期</label>
            <input
              v-model="formData.endDate"
              type="date"
              class="form-input"
            >
          </div>
        </div>

        <!-- Multi-Channel Input -->
        <div class="channel-input-header">
          <span class="channel-input-label">渠道数据</span>
          <button
            id="btn-add-channel"
            class="btn-add-channel"
            type="button"
            :disabled="availableChannels.length === 0"
            @click="togglePicker"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <line
                x1="12"
                y1="5"
                x2="12"
                y2="19"
              />
              <line
                x1="5"
                y1="12"
                x2="19"
                y2="12"
              />
            </svg>
            添加渠道
          </button>
          <div
            class="channel-picker"
            :class="{ visible: pickerVisible }"
          >
            <div
              v-for="channel in availableChannels"
              :key="channel.name"
              class="channel-picker-item"
              @click="addChannel(channel)"
            >
              <span>{{ channel.icon }}</span>
              <span>{{ channel.name }}</span>
            </div>
          </div>
        </div>

        <div class="channel-list">
          <div class="channel-row-header">
            <span class="header-cell" />
            <div class="channel-name header-cell channel-label">
              <span>渠道名称</span>
            </div>
            <span class="header-cell">花费(元)</span>
            <span class="header-cell">曝光量</span>
            <span class="header-cell">点击量</span>
            <span class="header-cell">转化数</span>
            <span class="header-cell">收入(元)</span>
          </div>

          <div
            v-for="(channel, index) in formData.channels"
            :key="index"
            class="channel-row"
          >
            <button
              class="channel-remove"
              title="移除"
              :disabled="formData.channels.length <= 1"
              @click="removeChannel(index)"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <line
                  x1="18"
                  y1="6"
                  x2="6"
                  y2="18"
                />
                <line
                  x1="6"
                  y1="6"
                  x2="18"
                  y2="18"
                />
              </svg>
            </button>
            <div class="channel-name">
              <div class="channel-icon">
                {{ getChannelIcon(channel.name) }}
              </div>
              <select
                v-model="channel.name"
                class="channel-name-input"
              >
                <option
                  v-for="ch in PREDEFINED_CHANNELS"
                  :key="ch.name"
                  :value="ch.name"
                >
                  {{ ch.name }}
                </option>
              </select>
            </div>
            <input
              type="number"
              class="channel-input"
              :value="channel.spend"
              placeholder="0"
              min="0"
              @input="channel.spend = $event.target.value === '' ? '' : Number($event.target.value)"
            >
            <input
              type="number"
              class="channel-input"
              :value="channel.impressions"
              placeholder="0"
              min="0"
              @input="channel.impressions = $event.target.value === '' ? '' : Number($event.target.value)"
            >
            <input
              type="number"
              class="channel-input"
              :value="channel.clicks"
              placeholder="0"
              min="0"
              @input="channel.clicks = $event.target.value === '' ? '' : Number($event.target.value)"
            >
            <input
              type="number"
              class="channel-input"
              :value="channel.conversions"
              placeholder="0"
              min="0"
              @input="channel.conversions = $event.target.value === '' ? '' : Number($event.target.value)"
            >
            <input
              type="number"
              class="channel-input"
              :value="channel.revenue"
              placeholder="0"
              min="0"
              @input="channel.revenue = $event.target.value === '' ? '' : Number($event.target.value)"
            >
          </div>
        </div>

        <!-- Total Row -->
        <div class="channel-total-row">
          <span />
          <span class="channel-total-label">合计</span>
          <span class="channel-total-value">¥{{ totals.spend.toLocaleString() }}</span>
          <span class="channel-total-value">{{ totals.impressions.toLocaleString() }}</span>
          <span class="channel-total-value">{{ totals.clicks.toLocaleString() }}</span>
          <span class="channel-total-value">{{ totals.conversions.toLocaleString() }}</span>
          <span class="channel-total-value">¥{{ totals.revenue.toLocaleString() }}</span>
        </div>

        <!-- File Upload -->
        <div style="margin-top: 20px;">
          <label
            class="form-label"
            style="margin-bottom: 8px; display: block;"
          >或上传数据文件（支持 CSV 格式）</label>
          <div
            class="file-upload-area"
            :class="{ dragover: isDragOver }"
            @drop.prevent="handleDrop"
            @dragover.prevent="handleDragOver"
            @dragleave="handleDragLeave"
            @click="triggerFileInput"
          >
            <div class="file-upload-icon">
              📁
            </div>
            <div class="file-upload-text">
              拖拽 CSV 文件到此处或点击上传
            </div>
            <div class="file-upload-hint">
              暂仅支持 CSV 格式 · 点击下载
              <span
                class="template-link"
                @click.stop="downloadTemplate('csv')"
              >CSV 模板</span>
            </div>
            <input
              ref="fileInputRef"
              type="file"
              accept=".csv"
              style="display:none"
              @change="handleFileSelect"
            >
          </div>
        </div>
      </div>

      <!-- 自定义报告模板（统一入口，左右布局） -->
      <div class="card">
        <div class="card-header">
          <div class="card-icon">
            📋
          </div>
          <h2 class="card-title">
            自定义报告模板
          </h2>
          <span class="card-subtitle">多选 · 实时预览</span>
        </div>

        <div class="template-custom-layout">
          <!-- Left: Preview Skeleton -->
          <div class="template-preview">
            <div class="template-preview-title">
              {{ previewTitle }}
            </div>
            <div class="template-preview-subtitle">
              报告预览 · 随右侧勾选实时更新
            </div>
            <div class="template-preview-fields">
              <div
                v-for="field in REPORT_FIELDS"
                :key="field.id"
                class="template-preview-field"
                :class="{ active: formData.dimensions.includes(field.id) }"
              >
                <span class="template-preview-field-dot" />
                <span>{{ field.name }}</span>
              </div>
            </div>
          </div>

          <!-- Right: Field Selector -->
          <div class="template-field-list">
            <div
              v-for="field in REPORT_FIELDS"
              :key="field.id"
              class="template-field-item"
              :class="{ selected: formData.dimensions.includes(field.id) }"
              @click="toggleDimension(field.id)"
            >
              <div class="template-field-checkbox">
                <svg
                  v-if="formData.dimensions.includes(field.id)"
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <span class="template-field-name">{{ field.name }}</span>
            </div>
          </div>
        </div>
      </div>

      <button
        class="btn-primary"
        :disabled="isLoading"
        @click="generateReport"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          width="18"
          height="18"
        >
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
        {{ isLoading ? '分析中...' : '开始智能分析' }}
      </button>
    </main>

    <!-- API Key Modal -->
    <div
      class="modal-overlay"
      :class="{ show: showApiKeyModal }"
    >
      <div class="modal">
        <div class="modal-header">
          <span class="modal-title">配置 DeepSeek API</span>
          <button
            class="modal-close"
            @click="closeApiKeyModal"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <line
                x1="18"
                y1="6"
                x2="6"
                y2="18"
              />
              <line
                x1="6"
                y1="6"
                x2="18"
                y2="18"
              />
            </svg>
          </button>
        </div>
        <div class="api-key-modal-body">
          <div class="api-key-form">
            <div class="api-key-field">
              <label>API Key</label>
              <input
                v-model="apiKeyInput"
                type="password"
                placeholder="请输入您的 DeepSeek API Key"
              >
              <span class="api-key-hint">从 DeepSeek 平台获取，您的 Key 仅存储在本地浏览器中</span>
            </div>
            <div class="api-key-field">
              <label>Base URL（可选）</label>
              <input
                v-model="baseUrlInput"
                type="text"
                placeholder="https://api.deepseek.com"
              >
            </div>
            <div class="api-key-field">
              <label>模型（可选）</label>
              <input
                v-model="modelInput"
                type="text"
                placeholder="deepseek-chat"
              >
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button
            class="btn-modal-secondary"
            @click="closeApiKeyModal"
          >
            取消
          </button>
          <button
            class="btn-modal-primary"
            @click="saveApiKey"
          >
            保存
          </button>
        </div>
      </div>
    </div>

    <!-- Loading Overlay with Progress -->
    <div
      v-if="isLoading"
      class="loading-overlay"
    >
      <div class="progress-container">
        <div class="progress-bar-wrapper">
          <div
            class="progress-bar"
            :style="{ width: loadingProgress + '%' }"
          />
        </div>
        <div class="progress-stages">
          <div
            v-for="stage in progressStages"
            :key="stage.id"
            class="progress-stage"
            :class="{ active: loadingStage >= stage.id, done: loadingStage > stage.id }"
          >
            <span class="progress-stage-dot" />
            <span class="progress-stage-text">{{ stage.text }}</span>
          </div>
        </div>
        <div class="loading-text">
          {{ loadingText }}
        </div>
      </div>
    </div>

    <!-- Import Result Modal -->
    <div
      v-if="showImportModal"
      class="modal-overlay show"
    >
      <div class="modal import-result-modal">
        <div class="modal-header">
          <span class="modal-title">📥 导入结果</span>
        </div>
        <div class="import-result-body">
          <div class="import-stat success">
            <span class="stat-num">{{ importStats.valid }}</span>
            <span class="stat-label">行已导入</span>
          </div>
          <div class="import-stat skipped">
            <span class="stat-num">{{ importStats.skipped }}</span>
            <span class="stat-label">行已跳过</span>
          </div>
          <div
            v-if="importSkippedRows.length > 0"
            class="skipped-list"
          >
            <div class="skipped-title">
              跳过行详情
            </div>
            <div
              v-for="item in importSkippedRows"
              :key="item.rowNumber"
              class="skipped-item"
            >
              <span class="skipped-row">第 {{ item.rowNumber }} 行</span>
              <span class="skipped-reason">{{ getSkipReasonLabel(item.reason) }}</span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button
            class="btn-modal-primary"
            @click="closeImportModal"
          >
            确定
          </button>
        </div>
      </div>
    </div>

    <!-- Error Message (失败：底部 + 红色) -->
    <div
      v-if="errorMessage"
      class="error-message toast-error"
    >
      {{ errorMessage }}
      <button
        class="toast-close"
        @click="errorMessage = ''"
      >
        关闭
      </button>
    </div>

    <!-- Info Message (信息提示：顶部 + 蓝色) -->
    <div
      v-if="infoMessage"
      class="info-toast"
    >
      <span class="info-toast-icon">ⓘ</span>
      <span class="info-toast-text">{{ infoMessage }}</span>
      <button
        class="toast-close toast-close-light"
        @click="infoMessage = ''"
      >
        关闭
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores'
import { callDeepSeek, buildMarketingReportPrompt } from '../api/deepseek'
import { parseChannelsCsv } from '../services/csvParser'

const router = useRouter()
const store = useAppStore()

// Constants
const PREDEFINED_CHANNELS = [
  { name: '搜索引擎', icon: '🔍' },
  { name: '社交媒体', icon: '📱' },
  { name: '电商平台', icon: '🛒' },
  { name: '线下活动', icon: '🎪' }
]

// 报告字段（自定义模板选项）
const REPORT_FIELDS = [
  { id: 'summary', name: '摘要' },
  { id: 'channel', name: '渠道表现' },
  { id: 'insights', name: '关键洞察' },
  { id: 'suggestions', name: '优化建议' },
  { id: 'metrics', name: '核心指标' },
  { id: 'funnel', name: '漏斗分析' },
  { id: 'roi', name: 'ROI分析' }
]

// State
const formData = reactive({
  startDate: '',
  endDate: '',
  channels: [],
  dimensions: ['summary', 'funnel', 'roi', 'channel', 'insights', 'suggestions', 'metrics']
})

const pickerVisible = ref(false)
const isDragOver = ref(false)
const fileInputRef = ref(null)
const isLoading = ref(false)
const loadingText = ref('')
const loadingStage = ref(0)
const loadingProgress = ref(0)
const progressStages = [
  { id: 1, text: '准备数据', progress: 10 },
  { id: 2, text: '调用 AI', progress: 30 },
  { id: 3, text: '解析结果', progress: 70 },
  { id: 4, text: '渲染报告', progress: 100 }
]
const errorMessage = ref('')
const infoMessage = ref('')
const showApiKeyModal = ref(false)
const apiKeyInput = ref('')
const baseUrlInput = ref('https://api.deepseek.com')
const modelInput = ref('deepseek-chat')

// Import Result Modal state
const showImportModal = ref(false)
const importStats = ref({ valid: 0, skipped: 0 })
const importSkippedRows = ref([])

function closeImportModal() {
  showImportModal.value = false
  importSkippedRows.value = []
}

function getSkipReasonLabel(reason) {
  const labels = {
    MISSING_NAME: '渠道名称为空',
    NON_NUMERIC: '花费/曝光等字段格式错误',
    NEGATIVE_ZERO: '数值非法（负数或零）',
    CHANNEL_NOT_ALLOWED: '渠道名称不在支持范围内'
  }
  return labels[reason] || reason
}

// Computed
const totals = computed(() => {
  return formData.channels.reduce((acc, ch) => ({
    spend: acc.spend + (typeof ch.spend === 'number' ? ch.spend : 0),
    impressions: acc.impressions + (typeof ch.impressions === 'number' ? ch.impressions : 0),
    clicks: acc.clicks + (typeof ch.clicks === 'number' ? ch.clicks : 0),
    conversions: acc.conversions + (typeof ch.conversions === 'number' ? ch.conversions : 0),
    revenue: acc.revenue + (typeof ch.revenue === 'number' ? ch.revenue : 0)
  }), { spend: 0, impressions: 0, clicks: 0, conversions: 0, revenue: 0 })
})

const availableChannels = computed(() => {
  const usedNames = formData.channels.map(ch => ch.name)
  return PREDEFINED_CHANNELS.filter(ch => !usedNames.includes(ch.name))
})

const previewTitle = computed(() => {
  const selectedNames = formData.dimensions
    .map(id => REPORT_FIELDS.find(f => f.id === id)?.name || '')
    .filter(Boolean)
  if (selectedNames.length === REPORT_FIELDS.length) {
    return '营销活动分析报告'
  }
  if (selectedNames.length === 0) {
    return '营销活动分析报告 · （请选择字段）'
  }
  return '营销活动分析报告 · ' + selectedNames.join(' · ')
})

// Methods
function getChannelIcon(name) {
  const channel = PREDEFINED_CHANNELS.find(ch => ch.name === name)
  return channel ? channel.icon : '📊'
}

function addChannel(predefinedChannel) {
  formData.channels.push({
    name: predefinedChannel.name,
    spend: '',
    impressions: '',
    clicks: '',
    conversions: '',
    revenue: ''
  })
  pickerVisible.value = false
}

function removeChannel(index) {
  if (formData.channels.length > 1) {
    formData.channels.splice(index, 1)
  }
}

function togglePicker() {
  pickerVisible.value = !pickerVisible.value
}

function toggleDimension(dimId) {
  const index = formData.dimensions.indexOf(dimId)
  if (index === -1) {
    formData.dimensions.push(dimId)
  } else {
    formData.dimensions.splice(index, 1)
  }
}

function handleDragOver(_e) {
  isDragOver.value = true
}

function handleDragLeave(_e) {
  isDragOver.value = false
}

function handleDrop(e) {
  isDragOver.value = false
  const files = e.dataTransfer.files
  if (files.length > 0) {
    processFile(files[0])
  }
}

function triggerFileInput() {
  fileInputRef.value?.click()
}

function handleFileSelect(e) {
  const files = e.target.files
  if (files.length > 0) {
    processFile(files[0])
  }
}

async function processFile(file) {
  // Progress feedback: reading file
  showInfo('正在读取文件...')
  try {
    const result = await parseChannelsCsv(file)
    if (!result.ok) {
      // Format/size error: red bottom toast
      showError(result.message)
      return
    }

    const { rows, skipped, stats } = result

    // Upsert merge: deep clone to avoid mutation
    const newChannels = JSON.parse(JSON.stringify(formData.channels))
    rows.forEach(newRow => {
      const existing = newChannels.find(ch => ch.name === newRow.name)
      if (existing) {
        // Same name: overwrite numeric fields
        Object.assign(existing, newRow)
      } else {
        // New name: append row
        newChannels.push(newRow)
      }
    })
    formData.channels.splice(0, formData.channels.length, ...newChannels)

    // UI feedback decision table
    if (stats.skipped === 0) {
      // All rows imported successfully
      showInfo(`成功导入 ${stats.valid} 行渠道数据`)
    } else if (stats.skipped === stats.total) {
      // All rows skipped
      showInfo(`全部 ${stats.total} 行均无效，请检查模板`)
    } else {
      // Partial skip: show modal
      importStats.value = { valid: stats.valid, skipped: stats.skipped }
      importSkippedRows.value = skipped.slice(0, 20) // cap at 20 rows
      showImportModal.value = true
    }
  } catch (_e) {
    showError('文件解析失败：' + (_e.message || '未知错误'))
  }
}

function downloadTemplate(_format) {
  const header = ['Channel', '花费', '曝光量', '点击量', '转化数', '收入']
  const rows = [
    ['搜索引擎', '', '', '', '', ''],
    ['社交媒体', '', '', '', '', ''],
    ['电商平台', '', '', '', '', ''],
    ['线下活动', '', '', '', '', '']
  ]
  const csvContent = [header.join(','), ...rows.map(r => r.join(','))].join('\n')
  downloadFile(csvContent, '多渠道营销数据模板.csv', 'text/csv;charset=utf-8')
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob(['\ufeff' + content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function showError(msg) {
  errorMessage.value = msg
  infoMessage.value = ''
  setTimeout(() => {
    errorMessage.value = ''
  }, 5000)
}

function showInfo(msg) {
  infoMessage.value = msg
  errorMessage.value = ''
  setTimeout(() => {
    infoMessage.value = ''
  }, 5000)
}

function validateForm() {
  if (!formData.startDate || !formData.endDate) {
    showError('请填写开始和结束日期')
    return false
  }
  if (formData.channels.length === 0) {
    showError('请至少添加一个渠道')
    return false
  }
  for (let i = 0; i < formData.channels.length; i++) {
    const ch = formData.channels[i]
    if (!ch.name) {
      showError(`第 ${i + 1} 行：请选择渠道名称`)
      return false
    }
    // 空白校验：所有数字字段必须 > 0
    const fields = [
      { key: 'spend', label: '花费' },
      { key: 'impressions', label: '曝光量' },
      { key: 'clicks', label: '点击量' },
      { key: 'conversions', label: '转化数' },
      { key: 'revenue', label: '收入' }
    ]
    for (const f of fields) {
      const val = ch[f.key]
      if (val === '' || val === null || val === undefined || typeof val !== 'number' || val <= 0) {
        showError(`第 ${i + 1} 行「${ch.name}」：${f.label} 必须为大于 0 的数字`)
        return false
      }
    }
  }
  return true
}

function closeApiKeyModal() {
  showApiKeyModal.value = false
}

function saveApiKey() {
  if (!apiKeyInput.value.trim()) {
    showError('请输入 API Key')
    return
  }
  store.updateSettings({
    apiKey: apiKeyInput.value.trim(),
    baseUrl: baseUrlInput.value.trim() || 'https://api.deepseek.com',
    model: modelInput.value.trim() || 'deepseek-chat'
  })
  closeApiKeyModal()
  // Continue with report generation
  doGenerateReport()
}

async function generateReport() {
  // Check API Key
  if (!store.hasApiKey) {
    apiKeyInput.value = ''
    baseUrlInput.value = store.settings.baseUrl || 'https://api.deepseek.com'
    modelInput.value = store.settings.model || 'deepseek-chat'
    showApiKeyModal.value = true
    return
  }

  if (!validateForm()) return

  doGenerateReport()
}

async function doGenerateReport() {
  isLoading.value = true
  loadingStage.value = 1
  loadingProgress.value = 0
  loadingText.value = '正在整理数据...'
  store.setLoading(true, '正在生成分析报告')

  // 启动平滑进度动画（让用户感知持续进度，避免 60s 等待焦虑）
  let progressTimer = null
  const startProgressAnimation = (target, durationMs) => {
    return new Promise(resolve => {
      const start = loadingProgress.value
      const delta = target - start
      const tickMs = 100
      const steps = Math.max(1, Math.floor(durationMs / tickMs))
      let step = 0
      progressTimer = setInterval(() => {
        step += 1
        loadingProgress.value = Math.min(target, start + (delta * step / steps))
        if (step >= steps) {
          clearInterval(progressTimer)
          progressTimer = null
          resolve()
        }
      }, tickMs)
    })
  }

  // 维度轮播：在等待 AI 响应期间，按已选维度循环更新提示
  const fieldNames = formData.dimensions
    .map(id => REPORT_FIELDS.find(f => f.id === id)?.name || id)
  let rotateIndex = 0
  let rotateTimer = null
  const startDimensionRotate = () => {
    if (fieldNames.length === 0) {
      loadingText.value = 'AI 正在分析...'
      return
    }
    loadingText.value = `AI 正在分析：${fieldNames[0]}（1/${fieldNames.length}）`
    rotateIndex = 0
    rotateTimer = setInterval(() => {
      rotateIndex = (rotateIndex + 1) % fieldNames.length
      loadingText.value = `AI 正在分析：${fieldNames[rotateIndex]}（${rotateIndex + 1}/${fieldNames.length}）`
    }, 1800)
  }
  const stopDimensionRotate = () => {
    if (rotateTimer) {
      clearInterval(rotateTimer)
      rotateTimer = null
    }
  }

  try {
    // Stage 1: 准备数据（0 → 10%）
    loadingStage.value = 1
    await startProgressAnimation(10, 400)

    // Stage 2: 调用 AI（10% → 80%，带维度轮播 + onProgress 回调）
    loadingStage.value = 2
    loadingProgress.value = 10
    startDimensionRotate()

    const messages = buildMarketingReportPrompt({
      startDate: formData.startDate,
      endDate: formData.endDate,
      channels: formData.channels,
      dimensions: formData.dimensions
    })

    // 平滑爬升到 30%，覆盖 fetch 阶段
    await startProgressAnimation(30, 500)

    const result = await callDeepSeek({
      messages,
      apiKey: store.settings.apiKey,
      baseUrl: store.settings.baseUrl,
      model: store.settings.model,
      onProgress: (pct, text) => {
        // AI 响应到来后，平滑推进
        if (rotateTimer) {
          stopDimensionRotate()
        }
        loadingProgress.value = Math.max(loadingProgress.value, 30 + pct * 0.5)
        loadingText.value = text
      }
    })

    // Stage 3: 解析结果（80% → 95%）
    stopDimensionRotate()
    loadingStage.value = 3
    loadingProgress.value = 80
    loadingText.value = '正在解析报告内容...'
    await startProgressAnimation(95, 400)

    // Only include fields that were selected (user-chosen dimensions)
    const reportData = {
      title: '营销活动分析报告',
      startDate: formData.startDate,
      endDate: formData.endDate,
      dimensions: formData.dimensions,
      channels: JSON.parse(JSON.stringify(formData.channels)),
      metrics: result.metrics || {},
      summary: result.summary || '',
      channelPerformance: result.channelPerformance || [],
      insights: result.insights || [],
      suggestions: result.suggestions || []
    }

    // Stage 4: 渲染报告
    loadingStage.value = 4
    loadingProgress.value = 100
    loadingText.value = '报告生成完成！'
    await new Promise(resolve => setTimeout(resolve, 300))

    store.setCurrentReport(reportData)
    router.push('/report')
  } catch (e) {
    showError(e.message || '生成报告失败，请重试')
  } finally {
    if (rotateTimer) clearInterval(rotateTimer)
    if (progressTimer) clearInterval(progressTimer)
    isLoading.value = false
    loadingStage.value = 0
    loadingProgress.value = 0
    loadingText.value = ''
    store.setLoading(false)
  }
}

// Click outside handler
function handleClickOutside(e) {
  if (pickerVisible.value && !e.target.closest('.channel-input-header')) {
    pickerVisible.value = false
  }
}

// Lifecycle
onMounted(() => {
  // Initialize with one blank channel (no pre-filled data)
  if (formData.channels.length === 0) {
    const defaultChannel = PREDEFINED_CHANNELS[0]
    formData.channels.push({
      name: defaultChannel.name,
      spend: '',
      impressions: '',
      clicks: '',
      conversions: '',
      revenue: ''
    })
  }

  // Set default dates
  const today = new Date()
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
  formData.endDate = today.toISOString().split('T')[0]
  formData.startDate = firstDay.toISOString().split('T')[0]

  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
