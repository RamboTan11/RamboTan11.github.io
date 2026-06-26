<template>
  <div class="page-history">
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
      </div>
    </header>

    <main class="app-layout">
      <div class="page-header">
        <div class="page-title">
          <div class="page-title-icon">
            📋
          </div>
          历史报告
        </div>
      </div>

      <div
        v-if="reports.length > 0"
        class="report-list"
      >
        <div class="report-list-header">
          <span class="report-list-title">选择报告进行对比</span>
          <span class="report-list-count">共 {{ reports.length }} 份报告</span>
        </div>

        <div
          v-for="r in reports"
          :key="r.id"
          class="report-item"
          :class="{ selected: selectedReports.includes(r.id) }"
          @click="toggleSelect(r.id)"
        >
          <div class="report-item-checkbox">
            <svg
              v-if="selectedReports.includes(r.id)"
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
          <div class="report-item-content">
            <div class="report-item-header">
              <span class="report-item-title">{{ r.title || '营销活动分析报告' }}</span>
            </div>
            <div class="report-item-meta">
              {{ formatDate(r.createdAt) }} · {{ getChannelCount(r) }} 个渠道 · {{ getMainChannel(r) }}{{ getChannelCount(r) > 1 ? ' 等' : '' }} · 花费 ¥{{ getTotalSpend(r) }}
            </div>
          </div>
          <div class="report-item-stats">
            <div class="report-item-stat">
              <div class="report-item-stat-value">
                {{ getROI(r) }}x
              </div>
              <div class="report-item-stat-label">
                <span v-if="getChannelCount(r) > 1">平均 ROI</span>
                <span v-else>ROI</span>
              </div>
              <div
                v-if="getROIRangeText(r)"
                class="report-item-stat-range"
              >
                范围 {{ getROIRangeText(r) }}
              </div>
            </div>
            <div class="report-item-stat">
              <div class="report-item-stat-value">
                ¥{{ formatShortRevenue(r) }}
              </div>
              <div class="report-item-stat-label">
                收入
              </div>
            </div>
          </div>
          <div class="report-item-actions">
            <button
              class="mini-btn"
              @click.stop="viewReport(r.id)"
            >
              查看
            </button>
            <button
              class="mini-btn danger"
              @click.stop="confirmDelete(r.id)"
            >
              删除
            </button>
          </div>
        </div>
      </div>

      <div
        v-else
        class="card"
      >
        <div class="empty-state">
          <div class="empty-state-icon">
            📋
          </div>
          <div class="empty-state-title">
            还没有历史报告
          </div>
          <div class="empty-state-desc">
            先去生成一份吧
          </div>
          <button
            class="btn-primary"
            style="margin-top: 20px; width: auto;"
            @click="$router.push('/')"
          >
            新建分析
          </button>
        </div>
      </div>
    </main>

    <!-- Compare Bar -->
    <div
      class="compare-bar"
      :class="{ active: selectedReports.length > 0 }"
    >
      <div class="compare-bar-info">
        <div class="compare-bar-title">
          <div class="compare-bar-title-icon">
            🔄
          </div>
          报告对比
        </div>
        <span class="compare-bar-count">已选 {{ selectedReports.length }} 份（需选择2份）</span>
      </div>
      <div class="compare-bar-selected">
        <div
          v-for="id in selectedReports"
          :key="id"
          class="compare-bar-chip"
        >
          {{ getReportTitle(id) }}
          <button
            class="compare-bar-chip-remove"
            @click="removeFromCompare(id)"
          >
            ×
          </button>
        </div>
      </div>
      <div class="compare-bar-actions">
        <button
          class="btn-clear"
          @click="clearSelection"
        >
          清空
        </button>
        <button
          class="btn-compare-action"
          :disabled="selectedReports.length < 2"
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

    <!-- Delete Confirmation Modal -->
    <div
      class="modal-overlay"
      :class="{ show: showDeleteModal }"
    >
      <div
        class="modal"
        style="max-width: 400px;"
      >
        <div class="modal-header">
          <span class="modal-title">确认删除</span>
          <button
            class="modal-close"
            @click="showDeleteModal = false"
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
        <div class="modal-body">
          <p>确定要删除这份报告吗？此操作无法撤销。</p>
        </div>
        <div class="modal-footer">
          <button
            class="btn-modal-secondary"
            @click="showDeleteModal = false"
          >
            取消
          </button>
          <button
            class="btn-modal-primary"
            style="background: var(--error);"
            @click="doDelete"
          >
            删除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores'

const router = useRouter()
const store = useAppStore()

// State
const selectedReports = ref([])
const showDeleteModal = ref(false)
const reportToDelete = ref(null)

// Computed
const reports = computed(() => {
  return [...store.reports].sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt)
  })
})

// Methods
function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

function toNum(v) {
  return typeof v === 'number' ? v : 0
}

function getMainChannel(r) {
  if (r.channels && r.channels.length > 0) {
    return r.channels[0].name || '未知'
  }
  return '未知'
}

function getChannelCount(r) {
  return r.channels?.length || 0
}

function getTotalSpend(r) {
  if (r.channels && r.channels.length > 0) {
    return r.channels.reduce((sum, ch) => sum + toNum(ch.spend), 0).toLocaleString()
  }
  return '0'
}

function getTotalRevenue(r) {
  if (r.channels && r.channels.length > 0) {
    return r.channels.reduce((sum, ch) => sum + toNum(ch.revenue), 0)
  }
  return 0
}

/**
 * 计算报告 ROI
 * - 单渠道：直接返回该渠道的 ROI
 * - 多渠道：返回算术平均（保留 1 位小数）+ 范围信息
 */
function computeChannelROIs(r) {
  if (!r.channels || r.channels.length === 0) return []
  return r.channels.map(ch => {
    const spend = toNum(ch.spend)
    const revenue = toNum(ch.revenue)
    if (spend <= 0) return 0
    return revenue / spend
  })
}

function getROIInfo(r) {
  const rois = computeChannelROIs(r).filter(v => v > 0)
  if (rois.length === 0) {
    return { average: 0, range: null, count: 0, single: false }
  }
  if (rois.length === 1) {
    return { average: rois[0], range: null, count: 1, single: true }
  }
  const sum = rois.reduce((a, b) => a + b, 0)
  const avg = sum / rois.length
  const min = Math.min(...rois)
  const max = Math.max(...rois)
  return {
    average: avg,
    range: { min, max },
    count: rois.length,
    single: false
  }
}

function getROI(r) {
  const info = getROIInfo(r)
  if (info.count === 0) return '0.0'
  return info.average.toFixed(1)
}

function getROIRangeText(r) {
  const info = getROIInfo(r)
  if (info.count === 0 || !info.range) return ''
  return `${info.range.min.toFixed(1)} ~ ${info.range.max.toFixed(1)}`
}

function formatShortRevenue(r) {
  const revenue = getTotalRevenue(r)
  if (revenue >= 10000) {
    return (revenue / 10000).toFixed(1) + '万'
  }
  return revenue.toLocaleString()
}

function getReportTitle(id) {
  const r = store.reports.find(r => r.id === id)
  return r?.title || '营销活动分析报告'
}

function toggleSelect(id) {
  const index = selectedReports.value.indexOf(id)
  if (index === -1) {
    if (selectedReports.value.length < 10) {
      selectedReports.value.push(id)
    }
  } else {
    selectedReports.value.splice(index, 1)
  }
}

function removeFromCompare(id) {
  const index = selectedReports.value.indexOf(id)
  if (index !== -1) {
    selectedReports.value.splice(index, 1)
  }
}

function clearSelection() {
  selectedReports.value = []
}

function startCompare() {
  if (selectedReports.value.length < 2) return

  const reportsToCompare = selectedReports.value.map(id => {
    return store.reports.find(r => r.id === id)
  }).filter(Boolean)

  if (reportsToCompare.length >= 2) {
    store.setCompareReports(reportsToCompare)
    router.push('/compare')
  }
}

function viewReport(id) {
  const report = store.reports.find(r => r.id === id)
  if (report) {
    store.setCurrentReport(report)
    router.push('/report')
  }
}

function confirmDelete(id) {
  reportToDelete.value = id
  showDeleteModal.value = true
}

function doDelete() {
  if (reportToDelete.value) {
    store.removeReport(reportToDelete.value)
    // Also remove from selection
    const index = selectedReports.value.indexOf(reportToDelete.value)
    if (index !== -1) {
      selectedReports.value.splice(index, 1)
    }
  }
  showDeleteModal.value = false
  reportToDelete.value = null
}

// Lifecycle
onMounted(() => {
  // Reports are already loaded from store
})
</script>
