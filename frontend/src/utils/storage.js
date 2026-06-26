/**
 * Storage Utility
 * 封装 localStorage 操作，包含版本管理和容错处理
 */

const STORAGE_KEY = 'domi-assistant'
const SCHEMA_VERSION = 1

const defaultState = {
  schemaVersion: SCHEMA_VERSION,
  settings: {
    apiKey: '',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat'
  },
  reports: []
}

/**
 * 获取存储数据（带容错）
 * @returns {Object} 解析后的数据
 */
export function getData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { ...defaultState }
    }
    const data = JSON.parse(raw)
    return migrate(data)
  } catch (e) {
    console.warn('[Storage] 读取数据失败，使用默认值:', e.message)
    return { ...defaultState }
  }
}

/**
 * 保存数据（带容错）
 * @param {Object} data 要保存的数据
 * @returns {boolean} 是否保存成功
 */
export function setData(data) {
  try {
    const toSave = {
      ...defaultState,
      ...data,
      schemaVersion: SCHEMA_VERSION
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
    return true
  } catch (e) {
    console.error('[Storage] 保存数据失败:', e.message)
    return false
  }
}

/**
 * 获取设置
 * @returns {Object} 设置对象
 */
export function getSettings() {
  const data = getData()
  return data.settings || defaultState.settings
}

/**
 * 保存设置
 * @param {Object} settings 设置对象
 * @returns {boolean} 是否保存成功
 */
export function setSettings(settings) {
  const data = getData()
  data.settings = {
    ...defaultState.settings,
    ...settings
  }
  return setData(data)
}

/**
 * 获取历史报告
 * @returns {Array} 报告数组
 */
export function getReports() {
  const data = getData()
  return data.reports || []
}

/**
 * 添加报告到历史
 * @param {Object} report 报告对象
 * @returns {boolean} 是否添加成功
 */
export function addReport(report) {
  const data = getData()
  const reports = data.reports || []

  // 最多保留 50 份报告
  if (reports.length >= 50) {
    // 删除最旧的报告
    reports.shift()
  }

  const newReport = {
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    ...report
  }

  reports.push(newReport)
  data.reports = reports
  return setData(data)
}

/**
 * 删除报告
 * @param {string} reportId 报告ID
 * @returns {boolean} 是否删除成功
 */
export function deleteReport(reportId) {
  const data = getData()
  const reports = data.reports || []
  const filtered = reports.filter(r => r.id !== reportId)
  if (filtered.length === reports.length) {
    return false // 未找到报告
  }
  data.reports = filtered
  return setData(data)
}

/**
 * 根据ID获取报告
 * @param {string} reportId 报告ID
 * @returns {Object|null} 报告对象
 */
export function getReportById(reportId) {
  const reports = getReports()
  return reports.find(r => r.id === reportId) || null
}

/**
 * 数据迁移（处理版本不兼容）
 * @param {Object} data 旧数据
 * @returns {Object} 迁移后的数据
 */
function migrate(data) {
  // 如果没有版本号或版本过旧，执行迁移
  if (!data.schemaVersion || data.schemaVersion < SCHEMA_VERSION) {
    console.log(`[Storage] 执行数据迁移: v${data.schemaVersion || 0} -> v${SCHEMA_VERSION}`)

    // 处理老字段映射（v0 → v1）
    // 老版本中 apiKey 是 top-level 字段，需要映射到 settings.apiKey
    if (data.apiKey !== undefined && !data.settings?.apiKey) {
      data.settings = data.settings || {}
      data.settings.apiKey = data.apiKey
    }

    // 处理 settings 缺失字段（用默认值填充，而不是 undefined）
    // 使用 Object.assign 避免 undefined 覆盖 defaultState 的默认值
    const mergedSettings = Object.assign({}, defaultState.settings, data.settings)

    // 确保所有顶层字段都存在
    data = {
      ...defaultState,
      ...data,
      settings: mergedSettings,
      schemaVersion: SCHEMA_VERSION
    }
  }

  return data
}

/**
 * 清除所有数据
 * @returns {boolean} 是否清除成功
 */
export function clearAll() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return true
  } catch (e) {
    console.error('[Storage] 清除数据失败:', e.message)
    return false
  }
}

export default {
  getData,
  setData,
  getSettings,
  setSettings,
  getReports,
  addReport,
  deleteReport,
  getReportById,
  clearAll
}
