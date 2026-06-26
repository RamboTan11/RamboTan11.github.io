<template>
  <div class="page-compare">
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
    </header>

    <main class="app-layout">
      <div class="comparison-header">
        <div class="comparison-badge">
          <span>🔄</span>
          报告对比分析
        </div>
      </div>

      <!-- 顶部对比标识卡（A 报告 蓝 / B 报告 紫） -->
      <div class="card compare-identify-card">
        <div class="compare-identify-side compare-identify-a">
          <div class="compare-identify-chip">
            <span class="compare-identify-chip-dot" />
            <span class="compare-identify-chip-label">A · 报告 1</span>
          </div>
          <div class="compare-identify-time">
            {{ formatDate(report1?.createdAt) || '—' }}
          </div>
          <div class="compare-identify-meta">
            {{ (report1?.channels || []).length }} 个渠道 · 花费 ¥{{ formatNumber(getTotalSpend(report1)) }}
          </div>
        </div>
        <div class="compare-identify-vs">
          VS
        </div>
        <div class="compare-identify-side compare-identify-b">
          <div class="compare-identify-chip">
            <span class="compare-identify-chip-dot" />
            <span class="compare-identify-chip-label">B · 报告 2</span>
          </div>
          <div class="compare-identify-time">
            {{ formatDate(report2?.createdAt) || '—' }}
          </div>
          <div class="compare-identify-meta">
            {{ (report2?.channels || []).length }} 个渠道 · 花费 ¥{{ formatNumber(getTotalSpend(report2)) }}
          </div>
        </div>
      </div>

      <!-- 核心指标对比（A 蓝 / B 紫双柱图 + 图例） -->
      <div class="card">
        <div class="card-header">
          <div class="card-icon">
            📊
          </div>
          <h2 class="card-title">
            核心指标对比
          </h2>
          <span class="card-subtitle">
            <span class="compare-legend-item"><span class="compare-legend-dot compare-legend-a" />A · 报告 1</span>
            <span class="compare-legend-sep">vs</span>
            <span class="compare-legend-item"><span class="compare-legend-dot compare-legend-b" />B · 报告 2</span>
          </span>
        </div>

        <div class="comparison-chart">
          <div
            v-for="(metric, index) in chartMetrics"
            :key="index"
            class="comparison-bar-group"
            :style="{ height: getBarGroupHeight(metric.values) + 'px' }"
          >
            <div
              class="comparison-bar comparison-bar-a"
              :style="{ height: getBarHeight(metric.values[0]) + 'px' }"
            />
            <div
              class="comparison-bar comparison-bar-b"
              :style="{ height: getBarHeight(metric.values[1]) + 'px' }"
            />
          </div>
        </div>
        <div class="comparison-label">
          <span
            v-for="(metric, index) in chartMetrics"
            :key="index"
          >{{ metric.label }}</span>
        </div>
      </div>

      <!-- 详细对比（每行加 A/B 颜色 chip） -->
      <div class="card">
        <div class="card-header">
          <div class="card-icon">
            📈
          </div>
          <h2 class="card-title">
            详细对比
          </h2>
          <span class="card-subtitle">
            <span class="compare-legend-item"><span class="compare-legend-dot compare-legend-a" />{{ formatShortDate(report1?.createdAt) }} · A</span>
            <span class="compare-legend-sep">vs</span>
            <span class="compare-legend-item"><span class="compare-legend-dot compare-legend-b" />{{ formatShortDate(report2?.createdAt) }} · B</span>
          </span>
        </div>

        <div class="comparison-metric">
          <span class="comparison-metric-name">花费金额</span>
          <div class="comparison-metric-values">
            <span class="comparison-metric-value compare-value-a">
              ¥{{ formatNumber(getTotalSpend(report1)) }}
            </span>
            <span class="comparison-metric-value compare-value-b">
              ¥{{ formatNumber(getTotalSpend(report2)) }}
            </span>
            <span
              class="comparison-change"
              :class="getChangeClass('spend')"
            >{{ getSpendChange() }}</span>
          </div>
        </div>

        <div class="comparison-metric">
          <span class="comparison-metric-name">曝光量</span>
          <div class="comparison-metric-values">
            <span class="comparison-metric-value compare-value-a">
              {{ formatNumber(getTotalImpressions(report1)) }}
            </span>
            <span class="comparison-metric-value compare-value-b">
              {{ formatNumber(getTotalImpressions(report2)) }}
            </span>
            <span
              class="comparison-change"
              :class="getChangeClass('impressions')"
            >{{ getImpressionsChange() }}</span>
          </div>
        </div>

        <div class="comparison-metric">
          <span class="comparison-metric-name">点击量</span>
          <div class="comparison-metric-values">
            <span class="comparison-metric-value compare-value-a">
              {{ formatNumber(getTotalClicks(report1)) }}
            </span>
            <span class="comparison-metric-value compare-value-b">
              {{ formatNumber(getTotalClicks(report2)) }}
            </span>
            <span
              class="comparison-change"
              :class="getChangeClass('clicks')"
            >{{ getClicksChange() }}</span>
          </div>
        </div>

        <div class="comparison-metric">
          <span class="comparison-metric-name">转化数</span>
          <div class="comparison-metric-values">
            <span class="comparison-metric-value compare-value-a">
              {{ formatNumber(getTotalConversions(report1)) }}
            </span>
            <span class="comparison-metric-value compare-value-b">
              {{ formatNumber(getTotalConversions(report2)) }}
            </span>
            <span
              class="comparison-change"
              :class="getChangeClass('conversions')"
            >{{ getConversionsChange() }}</span>
          </div>
        </div>

        <div class="comparison-metric">
          <span class="comparison-metric-name">收入</span>
          <div class="comparison-metric-values">
            <span class="comparison-metric-value compare-value-a">
              ¥{{ formatNumber(getTotalRevenue(report1)) }}
            </span>
            <span class="comparison-metric-value compare-value-b">
              ¥{{ formatNumber(getTotalRevenue(report2)) }}
            </span>
            <span
              class="comparison-change"
              :class="getChangeClass('revenue')"
            >{{ getRevenueChange() }}</span>
          </div>
        </div>

        <div class="comparison-metric">
          <span class="comparison-metric-name">ROI</span>
          <div class="comparison-metric-values">
            <span class="comparison-metric-value compare-value-a">
              {{ getROI(report1) }}x
            </span>
            <span class="comparison-metric-value compare-value-b">
              {{ getROI(report2) }}x
            </span>
            <span
              class="comparison-change"
              :class="getChangeClass('roi')"
            >{{ getROIChange() }}</span>
          </div>
        </div>

        <div class="comparison-metric">
          <span class="comparison-metric-name">CTR</span>
          <div class="comparison-metric-values">
            <span class="comparison-metric-value compare-value-a">
              {{ getCTR(report1) }}%
            </span>
            <span class="comparison-metric-value compare-value-b">
              {{ getCTR(report2) }}%
            </span>
            <span class="comparison-change neutral">{{ getCTRChange() }}</span>
          </div>
        </div>

        <div class="comparison-metric">
          <span class="comparison-metric-name">CVR</span>
          <div class="comparison-metric-values">
            <span class="comparison-metric-value compare-value-a">
              {{ getCVR(report1) }}%
            </span>
            <span class="comparison-metric-value compare-value-b">
              {{ getCVR(report2) }}%
            </span>
            <span class="comparison-change neutral">{{ getCVRChange() }}</span>
          </div>
        </div>

        <div class="comparison-metric">
          <span class="comparison-metric-name">CPA</span>
          <div class="comparison-metric-values">
            <span class="comparison-metric-value compare-value-a">
              ¥{{ getCPA(report1) }}
            </span>
            <span class="comparison-metric-value compare-value-b">
              ¥{{ getCPA(report2) }}
            </span>
            <span class="comparison-change neutral">{{ getCPAChange() }}</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-icon">
            💡
          </div>
          <h2 class="card-title">
            对比结论
          </h2>
        </div>

        <div class="findings-list">
          <div
            class="finding-item"
            :style="{ borderLeftColor: 'var(--success)' }"
          >
            <span
              class="finding-number"
              :style="{ background: 'var(--success)' }"
            >✓</span>
            <p class="finding-text">
              {{ conclusion1 }}
            </p>
          </div>
          <div
            class="finding-item"
            :style="{ borderLeftColor: 'var(--success)' }"
          >
            <span
              class="finding-number"
              :style="{ background: 'var(--success)' }"
            >✓</span>
            <p class="finding-text">
              {{ conclusion2 }}
            </p>
          </div>
          <div
            class="finding-item"
            :style="{ borderLeftColor: 'var(--warning)' }"
          >
            <span
              class="finding-number"
              :style="{ background: 'var(--warning)' }"
            >!</span>
            <p class="finding-text">
              {{ conclusion3 }}
            </p>
          </div>
          <div
            class="finding-item"
            :style="{ borderLeftColor: 'var(--primary)' }"
          >
            <span
              class="finding-number"
              :style="{ background: 'var(--primary)' }"
            >→</span>
            <p class="finding-text">
              {{ conclusion4 }}
            </p>
          </div>
        </div>

        <!-- 报告 1 / 报告 2 时间轴图例 -->
        <div class="compare-timeline-legend">
          <div class="compare-timeline-item compare-timeline-a">
            <span class="compare-timeline-label">A · 报告 1</span>
            <span class="compare-timeline-time">{{ formatDate(report1?.createdAt) || '—' }}</span>
          </div>
          <div class="compare-timeline-arrow">
            →
          </div>
          <div class="compare-timeline-item compare-timeline-b">
            <span class="compare-timeline-label">B · 报告 2</span>
            <span class="compare-timeline-time">{{ formatDate(report2?.createdAt) || '—' }}</span>
          </div>
        </div>
      </div>

      <div style="display: flex; gap: 12px; margin-top: 20px;">
        <button
          class="btn-secondary"
          style="flex: 1;"
          @click="$router.push('/history')"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            width="16"
            height="16"
          >
            <line
              x1="19"
              y1="12"
              x2="5"
              y2="12"
            />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          返回
        </button>
        <button
          class="btn-secondary"
          style="flex: 1;"
          @click="clearCompare"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            width="16"
            height="16"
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
          清空选择
        </button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores'

const router = useRouter()
const store = useAppStore()

// State
const report1 = ref(null)
const report2 = ref(null)

// Computed
const chartMetrics = computed(() => {
  return [
    { label: '花费', values: [getTotalSpend(report1.value), getTotalSpend(report2.value)] },
    { label: '曝光', values: [getTotalImpressions(report1.value), getTotalImpressions(report2.value)] },
    { label: '点击', values: [getTotalClicks(report1.value), getTotalClicks(report2.value)] },
    { label: '转化', values: [getTotalConversions(report1.value), getTotalConversions(report2.value)] },
    { label: '收入', values: [getTotalRevenue(report1.value), getTotalRevenue(report2.value)] }
  ]
})

const conclusion1 = computed(() => {
  const roi1 = parseFloat(getROI(report1.value)) || 0
  const roi2 = parseFloat(getROI(report2.value)) || 0
  const better = roi2 > roi1 ? 'B 报告' : 'A 报告'
  const change = Math.abs(((roi2 - roi1) / roi1 * 100)).toFixed(0)
  if (roi2 === roi1) return '两份报告的 ROI 相同'
  return `${better}整体表现更优，ROI 相差 ${change}%`
})

const conclusion2 = computed(() => {
  const rev1 = getTotalRevenue(report1.value)
  const rev2 = getTotalRevenue(report2.value)
  const spend1 = getTotalSpend(report1.value)
  const spend2 = getTotalSpend(report2.value)
  if (rev2 === rev1 && spend2 === spend1) return '两份报告的收入和花费相同'
  const better = rev2 > rev1 ? 'B 报告收入更高' : 'A 报告收入更高'
  const spendChange = Math.abs(((spend2 - spend1) / spend1 * 100)).toFixed(0)
  return `${better}（花费变化 ${spendChange > 0 ? '+' : ''}${spendChange}%）`
})

const conclusion3 = computed(() => {
  const ctr1 = parseFloat(getCTR(report1.value)) || 0
  const ctr2 = parseFloat(getCTR(report2.value)) || 0
  const cvr1 = parseFloat(getCVR(report1.value)) || 0
  const cvr2 = parseFloat(getCVR(report2.value)) || 0
  if (ctr1 === ctr2 && cvr1 === cvr2) return '两份报告的 CTR 和 CVR 相同'
  if (ctr1 === ctr2) return 'CTR 相同，但 CVR 有所不同'
  if (cvr1 === cvr2) return 'CVR 相同，但 CTR 有所不同'
  return 'CTR 和 CVR 均有所不同'
})

const conclusion4 = computed(() => {
  const roi1 = parseFloat(getROI(report1.value)) || 0
  const roi2 = parseFloat(getROI(report2.value)) || 0
  if (roi2 > roi1) return '建议在保持当前策略的同时，参考表现更好的报告进行优化'
  if (roi1 > roi2) return '建议分析 ROI 提升的原因，并尝试复制到其他报告中'
  return '两份报告各有优劣，建议根据具体指标进行针对性优化'
})

// Methods
function getTotalSpend(r) {
  if (!r) return 0
  if (r.channels && r.channels.length > 0) {
    return r.channels.reduce((sum, ch) => sum + (parseFloat(ch.spend) || 0), 0)
  }
  return r.metrics?.totalSpend || 0
}

function getTotalRevenue(r) {
  if (!r) return 0
  if (r.channels && r.channels.length > 0) {
    return r.channels.reduce((sum, ch) => sum + (parseFloat(ch.revenue) || 0), 0)
  }
  return r.metrics?.totalRevenue || 0
}

function getTotalImpressions(r) {
  if (!r || !r.channels) return 0
  return r.channels.reduce((sum, ch) => sum + (parseInt(ch.impressions) || 0), 0)
}

function getTotalClicks(r) {
  if (!r || !r.channels) return 0
  return r.channels.reduce((sum, ch) => sum + (parseInt(ch.clicks) || 0), 0)
}

function getTotalConversions(r) {
  if (!r || !r.channels) return 0
  return r.channels.reduce((sum, ch) => sum + (parseInt(ch.conversions) || 0), 0)
}

function getROI(r) {
  const spend = getTotalSpend(r)
  const revenue = getTotalRevenue(r)
  if (spend > 0) return (revenue / spend).toFixed(1)
  return '0.0'
}

function getCTR(r) {
  const impressions = getTotalImpressions(r)
  const clicks = getTotalClicks(r)
  if (impressions > 0) return ((clicks / impressions) * 100).toFixed(1)
  return '0.0'
}

function getCVR(r) {
  const clicks = getTotalClicks(r)
  const conversions = getTotalConversions(r)
  if (clicks > 0) return ((conversions / clicks) * 100).toFixed(1)
  return '0.0'
}

function getCPA(r) {
  const spend = getTotalSpend(r)
  const conversions = getTotalConversions(r)
  if (conversions > 0) return Math.round(spend / conversions)
  return '0'
}

function formatNumber(num) {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num?.toLocaleString() || '0'
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function formatShortDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function getBarGroupHeight(values) {
  const max = Math.max(...values, 1)
  return Math.max(20, Math.round((max / Math.max(...chartMetrics.value.map(m => Math.max(...m.values)), 1)) * 100))
}

function getBarHeight(value) {
  const max = Math.max(...chartMetrics.value.map(m => Math.max(...m.values)), 1)
  return Math.max(10, Math.round((value / max) * 100))
}

function getChangeClass(type) {
  let val1, val2
  switch (type) {
    case 'spend':
      val1 = getTotalSpend(report1.value)
      val2 = getTotalSpend(report2.value)
      break
    case 'impressions':
      val1 = getTotalImpressions(report1.value)
      val2 = getTotalImpressions(report2.value)
      break
    case 'clicks':
      val1 = getTotalClicks(report1.value)
      val2 = getTotalClicks(report2.value)
      break
    case 'conversions':
      val1 = getTotalConversions(report1.value)
      val2 = getTotalConversions(report2.value)
      break
    case 'revenue':
      val1 = getTotalRevenue(report1.value)
      val2 = getTotalRevenue(report2.value)
      break
    case 'roi':
      val1 = parseFloat(getROI(report1.value)) || 0
      val2 = parseFloat(getROI(report2.value)) || 0
      break
    default:
      return 'neutral'
  }

  if (val2 > val1) return 'up'
  if (val2 < val1) return 'down'
  return 'neutral'
}

function getSpendChange() {
  const v1 = getTotalSpend(report1.value)
  const v2 = getTotalSpend(report2.value)
  if (v2 === v1) return '持平'
  const change = ((v2 - v1) / v1 * 100).toFixed(0)
  return `${change > 0 ? '↑' : '↓'} ${Math.abs(change)}%`
}

function getImpressionsChange() {
  const v1 = getTotalImpressions(report1.value)
  const v2 = getTotalImpressions(report2.value)
  if (v2 === v1) return '持平'
  const change = ((v2 - v1) / v1 * 100).toFixed(0)
  return `${change > 0 ? '↑' : '↓'} ${Math.abs(change)}%`
}

function getClicksChange() {
  const v1 = getTotalClicks(report1.value)
  const v2 = getTotalClicks(report2.value)
  if (v2 === v1) return '持平'
  const change = ((v2 - v1) / v1 * 100).toFixed(0)
  return `${change > 0 ? '↑' : '↓'} ${Math.abs(change)}%`
}

function getConversionsChange() {
  const v1 = getTotalConversions(report1.value)
  const v2 = getTotalConversions(report2.value)
  if (v2 === v1) return '持平'
  const change = ((v2 - v1) / v1 * 100).toFixed(0)
  return `${change > 0 ? '↑' : '↓'} ${Math.abs(change)}%`
}

function getRevenueChange() {
  const v1 = getTotalRevenue(report1.value)
  const v2 = getTotalRevenue(report2.value)
  if (v2 === v1) return '持平'
  const change = ((v2 - v1) / v1 * 100).toFixed(0)
  return `${change > 0 ? '↑' : '↓'} ${Math.abs(change)}%`
}

function getROIChange() {
  const v1 = parseFloat(getROI(report1.value)) || 0
  const v2 = parseFloat(getROI(report2.value)) || 0
  if (v2 === v1) return '持平'
  const change = ((v2 - v1) / v1 * 100).toFixed(0)
  return `${change > 0 ? '↑' : '↓'} ${Math.abs(change)}%`
}

function getCTRChange() {
  const v1 = parseFloat(getCTR(report1.value)) || 0
  const v2 = parseFloat(getCTR(report2.value)) || 0
  if (v2 === v1) return '持平'
  return '变化'
}

function getCVRChange() {
  const v1 = parseFloat(getCVR(report1.value)) || 0
  const v2 = parseFloat(getCVR(report2.value)) || 0
  if (v2 === v1) return '持平'
  return '变化'
}

function getCPAChange() {
  const v1 = parseFloat(getCPA(report1.value)) || 0
  const v2 = parseFloat(getCPA(report2.value)) || 0
  if (v2 === v1) return '持平'
  return '变化'
}

function clearCompare() {
  store.setCompareReports([])
  router.push('/history')
}

function goBack() {
  // 对比页通常从历史页进入：router.back 优先，fallback 历史页
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/history')
  }
}

// Lifecycle
onMounted(() => {
  const reports = store.compareReports
  if (reports && reports.length >= 2) {
    report1.value = reports[0]
    report2.value = reports[1]
  } else {
    // Redirect if not enough reports
    router.push('/history')
  }
})
</script>
