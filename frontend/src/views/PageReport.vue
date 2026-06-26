<template>
  <div class="page-report">
    <header class="app-header">
      <div
        class="logo"
        style="gap: 12px;"
      >
        <button
          class="icon-btn back-btn"
          title="返回"
          aria-label="返回"
          @click="goBack"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line
              x1="19"
              y1="12"
              x2="5"
              y2="12"
            />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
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
        <button
          class="icon-btn"
          title="新建分析"
          @click="$router.push('/')"
        >
          <svg
            width="18"
            height="18"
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
        </button>
        <button
          class="icon-btn"
          title="导出报告"
          @click="downloadReport"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line
              x1="12"
              y1="15"
              x2="12"
              y2="3"
            />
          </svg>
        </button>
      </div>
    </header>

    <main class="app-layout">
      <!-- Report Header -->
      <div class="report-header">
        <div>
          <h1 class="report-title">
            {{ report.title || '营销活动分析报告' }}
          </h1>
          <p class="report-meta">
            生成时间：{{ formatDate(report.createdAt) }} · 花费 ¥{{ totalSpend.toLocaleString() }}
          </p>
        </div>
        <div class="report-actions">
          <!-- Dropdown Compare Button -->
          <div
            ref="dropdownRef"
            class="dropdown-compare"
          >
            <button
              class="dropdown-compare-btn"
              :class="{ active: dropdownVisible }"
              @click="toggleDropdown"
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
                  y1="20"
                  x2="18"
                  y2="10"
                />
                <line
                  x1="12"
                  y1="20"
                  x2="12"
                  y2="4"
                />
                <line
                  x1="6"
                  y1="20"
                  x2="6"
                  y2="14"
                />
              </svg>
              历史报告对比
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <div
              class="dropdown-compare-panel"
              :class="{ show: dropdownVisible }"
            >
              <div class="dropdown-header">
                <div class="dropdown-title">
                  <span>🔄</span>
                  选择历史报告
                </div>
                <span class="dropdown-subtitle">选择一个报告与当前报告对比</span>
              </div>
              <div class="dropdown-list">
                <div
                  v-for="r in historyReports"
                  :key="r.id"
                  class="dropdown-item"
                  :class="{ selected: selectedHistoryReport?.id === r.id }"
                  @click="selectHistoryReport(r)"
                >
                  <div class="dropdown-item-radio" />
                  <div class="dropdown-item-content">
                    <div class="dropdown-item-title">
                      {{ r.title }}
                    </div>
                    <div class="dropdown-item-meta">
                      {{ formatDate(r.createdAt) }} · 花费 ¥{{ getReportSpend(r) }}
                    </div>
                  </div>
                  <div class="dropdown-item-stats">
                    <div class="dropdown-item-stat">
                      {{ getReportROI(r) }}x
                    </div>
                    <div class="dropdown-item-stat-label">
                      ROI
                    </div>
                  </div>
                </div>
                <div
                  v-if="historyReports.length === 0"
                  class="empty-state"
                  style="padding: 24px;"
                >
                  <p style="color: var(--text-tertiary); font-size: 13px;">
                    暂无历史报告
                  </p>
                </div>
              </div>
              <div class="dropdown-footer">
                <div class="dropdown-footer-hint">
                  {{ selectedHistoryReport ? `已选择：${selectedHistoryReport.title}` : '请选择一个历史报告' }}
                </div>
                <button
                  class="dropdown-compare-action"
                  :disabled="!selectedHistoryReport"
                  @click="startCompare"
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
                      y1="20"
                      x2="18"
                      y2="10"
                    />
                    <line
                      x1="12"
                      y1="20"
                      x2="12"
                      y2="4"
                    />
                    <line
                      x1="6"
                      y1="20"
                      x2="6"
                      y2="14"
                    />
                  </svg>
                  开始对比
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Stats Overview -->
      <div
        v-if="hasDimension('metrics')"
        class="card"
      >
        <div class="card-header">
          <div class="card-icon">
            📊
          </div>
          <h2 class="card-title">
            数据概览
          </h2>
        </div>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">
              {{ totalSpend.toLocaleString() }}
            </div>
            <div class="stat-label">
              花费（元）
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-value">
              {{ totalImpressions.toLocaleString() }}
            </div>
            <div class="stat-label">
              曝光量
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-value">
              {{ totalClicks.toLocaleString() }}
            </div>
            <div class="stat-label">
              点击量
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-value">
              {{ totalConversions.toLocaleString() }}
            </div>
            <div class="stat-label">
              转化数
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-value">
              {{ totalRevenue.toLocaleString() }}
            </div>
            <div class="stat-label">
              收入（元）
            </div>
          </div>
        </div>
      </div>

      <!-- Summary -->
      <div
        v-if="hasDimension('summary') && report.summary"
        class="card"
      >
        <div class="card-header">
          <div class="card-icon">
            📝
          </div>
          <h2 class="card-title">
            报告摘要
          </h2>
        </div>
        <div
          class="summary-text"
          style="font-size: 14px; line-height: 1.7; color: var(--text-primary); white-space: pre-wrap;"
        >
          {{ report.summary }}
        </div>
      </div>

      <!-- Core Findings -->
      <div
        v-if="hasDimension('insights') && report.insights && report.insights.length > 0"
        class="card"
      >
        <div class="card-header">
          <div class="card-icon">
            💡
          </div>
          <h2 class="card-title">
            核心发现
          </h2>
        </div>
        <div class="findings-list">
          <div
            v-for="(insight, index) in report.insights"
            :key="index"
            class="finding-item"
          >
            <span class="finding-number">{{ index + 1 }}</span>
            <p class="finding-text">
              {{ insight }}
            </p>
          </div>
        </div>
      </div>

      <!-- Channel Analysis -->
      <div
        v-if="hasDimension('channel') && report.channelPerformance && report.channelPerformance.length > 0"
        class="card"
      >
        <div class="card-header">
          <div class="card-icon">
            🎯
          </div>
          <h2 class="card-title">
            渠道效果分析
          </h2>
        </div>
        <div class="channel-analysis-table">
          <div class="channel-analysis-header">
            <span>渠道</span>
            <span>花费</span>
            <span>曝光</span>
            <span>点击</span>
            <span>转化</span>
            <span>收入</span>
            <span>ROI</span>
          </div>
          <div
            v-for="(ch, index) in report.channelPerformance"
            :key="index"
            class="channel-analysis-row"
          >
            <div class="channel-analysis-cell">
              <span class="channel-badge">{{ getChannelIcon(ch.name) }}</span>
              <span>{{ ch.name }}</span>
            </div>
            <span>¥{{ formatNumber(ch.spend) }}</span>
            <span>{{ formatNumber(ch.impressions) }}</span>
            <span>{{ formatNumber(ch.clicks) }}</span>
            <span>{{ formatNumber(ch.conversions) }}</span>
            <span>¥{{ formatNumber(ch.revenue) }}</span>
            <span :class="getROIClass(ch.roi)">{{ ch.roi }}x</span>
          </div>
          <div class="channel-analysis-row total">
            <div class="channel-analysis-cell">
              <span>合计</span>
            </div>
            <span>¥{{ totalSpend.toLocaleString() }}</span>
            <span>{{ totalImpressions.toLocaleString() }}</span>
            <span>{{ totalClicks.toLocaleString() }}</span>
            <span>{{ totalConversions.toLocaleString() }}</span>
            <span>¥{{ totalRevenue.toLocaleString() }}</span>
            <span :class="getROIClass(overallROI)">{{ overallROI }}x</span>
          </div>
        </div>
      </div>

      <!-- Funnel Analysis -->
      <div
        v-if="hasDimension('funnel')"
        class="card"
      >
        <div class="card-header">
          <div class="card-icon">
            📈
          </div>
          <h2 class="card-title">
            漏斗分析
          </h2>
        </div>
        <div class="chart-container">
          <div class="chart-bars">
            <div
              class="chart-bar"
              :style="{ height: getBarHeight(totalImpressions) + 'px' }"
            >
              <span class="chart-bar-label">{{ formatNumber(totalImpressions) }}</span>
            </div>
            <div
              class="chart-bar"
              :style="{ height: getBarHeight(totalClicks) + 'px' }"
            >
              <span class="chart-bar-label">{{ formatNumber(totalClicks) }}</span>
            </div>
            <div
              class="chart-bar"
              :style="{ height: getBarHeight(totalConversions) + 'px' }"
            >
              <span class="chart-bar-label">{{ formatNumber(totalConversions) }}</span>
            </div>
          </div>
          <div class="chart-legend">
            <div class="legend-item">
              <div
                class="legend-dot"
                style="background: var(--primary);"
              />
              <span>曝光 → 点击 → 转化</span>
            </div>
          </div>
        </div>
        <div class="kpi-grid">
          <div class="kpi-item">
            <div class="kpi-icon">
              📊
            </div>
            <div>
              <div class="kpi-value">
                {{ ctr }}%
              </div>
              <div class="kpi-label">
                CTR (点击率)
              </div>
            </div>
          </div>
          <div class="kpi-item">
            <div class="kpi-icon">
              🎯
            </div>
            <div>
              <div class="kpi-value">
                {{ cvr }}%
              </div>
              <div class="kpi-label">
                CVR (转化率)
              </div>
            </div>
          </div>
          <div class="kpi-item">
            <div class="kpi-icon">
              💰
            </div>
            <div>
              <div class="kpi-value">
                ¥{{ cpa }}
              </div>
              <div class="kpi-label">
                CPA (获客成本)
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ROI Analysis -->
      <div
        v-if="hasDimension('roi')"
        class="card"
      >
        <div class="card-header">
          <div class="card-icon">
            📈
          </div>
          <h2 class="card-title">
            ROI分析
          </h2>
        </div>
        <div class="roi-container">
          <div class="roi-donut">
            <svg
              width="160"
              height="160"
              viewBox="0 0 160 160"
            >
              <circle
                class="roi-circle"
                cx="80"
                cy="80"
                r="63"
              />
              <circle
                class="roi-progress"
                cx="80"
                cy="80"
                r="63"
                :style="{ strokeDashoffset: roiStrokeOffset }"
              />
            </svg>
            <div class="roi-value">
              <div class="roi-number">
                {{ overallROI }}x
              </div>
              <div class="roi-label">
                <span v-if="overallROIMeta.count > 1">平均 ROI（{{ overallROIMeta.count }} 渠道）</span>
                <span v-else>整体 ROI</span>
              </div>
              <div
                v-if="overallROIMeta.range"
                class="roi-range"
              >
                范围 {{ overallROIMeta.range.min.toFixed(1) }} ~ {{ overallROIMeta.range.max.toFixed(1) }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Suggestions -->
      <div
        v-if="hasDimension('suggestions') && report.suggestions && report.suggestions.length > 0"
        class="card"
      >
        <div class="card-header">
          <div class="card-icon">
            💡
          </div>
          <h2 class="card-title">
            优化建议
          </h2>
        </div>
        <div class="recommendations-list">
          <div
            v-for="(suggestion, index) in report.suggestions"
            :key="index"
            class="recommendation-item"
            :class="{ 'priority-medium': suggestion.priority === 'medium' }"
          >
            <span
              class="recommendation-priority"
              :class="suggestion.priority === 'high' ? 'priority-high' : 'priority-medium'"
            >
              {{ suggestion.priority === 'high' ? '高优' : '中优' }}
            </span>
            <div class="recommendation-content">
              <div class="recommendation-title">
                {{ suggestion.title }}
              </div>
              <div class="recommendation-desc">
                {{ suggestion.description }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div style="display: flex; gap: 12px; margin-top: 20px;">
        <button
          class="btn-primary"
          style="flex: 1; margin-top: 0;"
          @click="saveToHistory"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            width="18"
            height="18"
          >
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
          </svg>
          保存到历史
        </button>
      </div>
    </main>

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

    <!-- Success Toast (成功：顶部 + 绿色) -->
    <div
      v-if="successMessage"
      class="success-toast"
    >
      <span class="success-toast-icon">✓</span>
      <span class="success-toast-text">{{ successMessage }}</span>
      <button
        class="toast-close toast-close-light"
        @click="successMessage = ''"
      >
        关闭
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores'

const router = useRouter()
const store = useAppStore()

// State
const report = ref({})
const dropdownVisible = ref(false)
const selectedHistoryReport = ref(null)
const dropdownRef = ref(null)
const errorMessage = ref('')
const successMessage = ref('')

// Computed
const historyReports = computed(() => {
  return store.reports.filter(r => r.id !== report.value.id)
})

// 已选维度集合（用于条件渲染）
const selectedDimensionSet = computed(() => {
  const dims = report.value.dimensions
  return new Set(Array.isArray(dims) ? dims : [])
})

function hasDimension(id) {
  // 老报告没有 dimensions 字段，默认全显示，避免历史数据空白
  if (!Array.isArray(report.value.dimensions)) return true
  return selectedDimensionSet.value.has(id)
}

function toNum(v) {
  return typeof v === 'number' ? v : 0
}

const totalSpend = computed(() => {
  if (report.value.channels && report.value.channels.length > 0) {
    return report.value.channels.reduce((sum, ch) => sum + toNum(ch.spend), 0)
  }
  return report.value.metrics?.totalSpend || 0
})

const totalRevenue = computed(() => {
  if (report.value.channels && report.value.channels.length > 0) {
    return report.value.channels.reduce((sum, ch) => sum + toNum(ch.revenue), 0)
  }
  return report.value.metrics?.totalRevenue || 0
})

const totalImpressions = computed(() => {
  if (report.value.channels && report.value.channels.length > 0) {
    return report.value.channels.reduce((sum, ch) => sum + toNum(ch.impressions), 0)
  }
  return 0
})

const totalClicks = computed(() => {
  if (report.value.channels && report.value.channels.length > 0) {
    return report.value.channels.reduce((sum, ch) => sum + toNum(ch.clicks), 0)
  }
  return 0
})

const totalConversions = computed(() => {
  if (report.value.channels && report.value.channels.length > 0) {
    return report.value.channels.reduce((sum, ch) => sum + toNum(ch.conversions), 0)
  }
  return 0
})

const overallROI = computed(() => {
  // 多渠道：算术平均（与历史报告列表口径一致）；单渠道：直接 = 该渠道 ROI
  const chs = report.value.channels || []
  const valid = chs.filter(ch => toNum(ch.spend) > 0)
  if (valid.length === 0) return '0.0'
  const rois = valid.map(ch => toNum(ch.revenue) / toNum(ch.spend))
  const avg = rois.reduce((a, b) => a + b, 0) / rois.length
  return avg.toFixed(1)
})

const overallROIMeta = computed(() => {
  const chs = report.value.channels || []
  const valid = chs.filter(ch => toNum(ch.spend) > 0)
  if (valid.length === 0) return { average: 0, range: null, count: 0 }
  const rois = valid.map(ch => toNum(ch.revenue) / toNum(ch.spend))
  const avg = rois.reduce((a, b) => a + b, 0) / rois.length
  if (valid.length === 1) {
    return { average: avg, range: null, count: 1 }
  }
  return {
    average: avg,
    range: { min: Math.min(...rois), max: Math.max(...rois) },
    count: valid.length
  }
})

const ctr = computed(() => {
  if (totalImpressions.value > 0 && totalClicks.value > 0) {
    return ((totalClicks.value / totalImpressions.value) * 100).toFixed(1)
  }
  return '0.0'
})

const cvr = computed(() => {
  if (totalClicks.value > 0 && totalConversions.value > 0) {
    return ((totalConversions.value / totalClicks.value) * 100).toFixed(1)
  }
  return '0.0'
})

const cpa = computed(() => {
  if (totalConversions.value > 0 && totalSpend.value > 0) {
    return Math.round(totalSpend.value / totalConversions.value)
  }
  return '0'
})

const roiStrokeOffset = computed(() => {
  const roi = parseFloat(overallROI.value) || 0
  const maxRoi = 10
  const progress = Math.min(roi / maxRoi, 1)
  const circumference = 2 * Math.PI * 63
  return circumference * (1 - progress)
})

// Methods
function formatDate(dateStr) {
  if (!dateStr) {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  }
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function goBack() {
  // router.back() 优先；无历史时 fallback 到输入页
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

function formatNumber(num) {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num?.toLocaleString() || '0'
}

function getChannelIcon(name) {
  const iconMap = {
    '搜索引擎': '🔍',
    '社交媒体': '📱',
    '电商平台': '🛒',
    '线下活动': '🎪'
  }
  return iconMap[name] || '📊'
}

function getROIClass(roi) {
  const roiNum = parseFloat(roi) || 0
  if (roiNum >= 5) return 'roi-high'
  if (roiNum >= 3) return 'roi-medium'
  return 'roi-low'
}

function getBarHeight(value) {
  const max = Math.max(totalImpressions.value, totalClicks.value, totalConversions.value)
  if (max === 0) return 20
  return Math.max(20, Math.round((value / max) * 120))
}

function toggleDropdown() {
  dropdownVisible.value = !dropdownVisible.value
}

function selectHistoryReport(r) {
  selectedHistoryReport.value = r
}

function startCompare() {
  if (!selectedHistoryReport.value) return
  store.setCompareReports([report.value, selectedHistoryReport.value])
  router.push('/compare')
}

function getReportSpend(r) {
  if (r.channels && r.channels.length > 0) {
    return r.channels.reduce((sum, ch) => sum + toNum(ch.spend), 0).toLocaleString()
  }
  return '0'
}

function getReportROI(r) {
  if (r.channels && r.channels.length > 0) {
    const spend = r.channels.reduce((sum, ch) => sum + toNum(ch.spend), 0)
    const revenue = r.channels.reduce((sum, ch) => sum + toNum(ch.revenue), 0)
    if (spend > 0) return (revenue / spend).toFixed(1)
  }
  return '0.0'
}

function downloadReport() {
  if (!report.value) return

  let markdown = `# ${report.value.title || '营销活动分析报告'}\n\n`
  markdown += `生成时间：${formatDate(report.value.createdAt)}\n\n`

  if (hasDimension('metrics')) {
    markdown += `## 数据概览\n\n`
    markdown += `| 指标 | 数值 |\n|------|------|\n`
    markdown += `| 总花费 | ¥${totalSpend.value.toLocaleString()} |\n`
    markdown += `| 总收入 | ¥${totalRevenue.value.toLocaleString()} |\n`
    markdown += `| 总曝光 | ${totalImpressions.value.toLocaleString()} |\n`
    markdown += `| 总点击 | ${totalClicks.value.toLocaleString()} |\n`
    markdown += `| 总转化 | ${totalConversions.value.toLocaleString()} |\n`
    markdown += `| 整体ROI | ${overallROI.value}x |\n\n`
  }

  if (hasDimension('summary') && report.value.summary) {
    markdown += `## 报告摘要\n\n${report.value.summary}\n\n`
  }

  if (hasDimension('insights') && report.value.insights && report.value.insights.length > 0) {
    markdown += `## 核心发现\n\n`
    report.value.insights.forEach((insight, i) => {
      markdown += `${i + 1}. ${insight}\n`
    })
    markdown += '\n'
  }

  if (hasDimension('channel') && report.value.channelPerformance && report.value.channelPerformance.length > 0) {
    markdown += `## 渠道分析\n\n`
    markdown += `| 渠道 | 花费 | 收入 | ROI |\n|------|------|------|-----|\n`
    report.value.channelPerformance.forEach(ch => {
      markdown += `| ${ch.name} | ¥${ch.spend} | ¥${ch.revenue} | ${ch.roi}x |\n`
    })
    markdown += '\n'
  }

  if (hasDimension('funnel')) {
    markdown += `## 漏斗分析\n\n`
    markdown += `- 曝光：${totalImpressions.value.toLocaleString()}\n`
    markdown += `- 点击：${totalClicks.value.toLocaleString()}\n`
    markdown += `- 转化：${totalConversions.value.toLocaleString()}\n`
    markdown += `- CTR：${ctr.value}%\n`
    markdown += `- CVR：${cvr.value}%\n`
    markdown += `- CPA：¥${cpa.value}\n\n`
  }

  if (hasDimension('roi')) {
    markdown += `## ROI 分析\n\n整体 ROI：${overallROI.value}x\n\n`
  }

  if (hasDimension('suggestions') && report.value.suggestions && report.value.suggestions.length > 0) {
    markdown += `## 优化建议\n\n`
    report.value.suggestions.forEach((s, i) => {
      markdown += `### ${i + 1}. ${s.title} [${s.priority === 'high' ? '高优' : '中优'}]\n`
      markdown += `${s.description}\n\n`
    })
  }

  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `营销活动分析报告_${formatDate().replace(/[:\s]/g, '')}.md`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function saveToHistory() {
  if (!report.value) return

  const saved = store.saveReport({
    ...report.value,
    createdAt: new Date().toISOString()
  })

  if (saved) {
    showSuccess('报告已保存到历史')
  } else {
    showError('保存失败，请重试')
  }
}

function showError(msg) {
  errorMessage.value = msg
  successMessage.value = ''
  setTimeout(() => {
    errorMessage.value = ''
  }, 3000)
}

function showSuccess(msg) {
  successMessage.value = msg
  errorMessage.value = ''
  setTimeout(() => {
    successMessage.value = ''
  }, 3000)
}

// Click outside handler
function handleClickOutside(e) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    dropdownVisible.value = false
  }
}

// Lifecycle
onMounted(() => {
  const currentReport = store.currentReport
  if (currentReport) {
    report.value = { ...currentReport, createdAt: new Date().toISOString() }
  } else {
    // Redirect to input if no report data
    router.push('/')
  }
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
