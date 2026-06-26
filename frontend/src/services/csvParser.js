/**
 * CSV 渠道数据解析服务
 * 纯函数：不修改入参，不操作 DOM/Pinia/localStorage
 */

import Papa from 'papaparse'

// 允许的渠道枚举
export const PREDEFINED_CHANNELS = ['搜索引擎', '社交媒体', '电商平台', '线下活动']

// 表头映射表：规范化后的标准字段 → 可接受的 CSV 表头列表
const HEADER_MAP = {
  name: ['channel', '渠道名称', '渠道'],
  spend: ['spend', '花费', '花费(元)'],
  impressions: ['impressions', '曝光量'],
  clicks: ['clicks', '点击量'],
  conversions: ['conversions', '转化数'],
  revenue: ['revenue', '收入', '收入(元)']
}

// 常量
const MAX_FILE_SIZE = 2 * 1024 * 1024 // 2MB
const MAX_ROWS = 200

/**
 * 规范化表头：将表头字符串转小写、去首尾空格
 * @param {string} header
 * @returns {string}
 */
function normalizeHeader(header) {
  return header.trim().toLowerCase()
}

/**
 * 根据规范化表头查找对应的标准字段名
 * @param {string} normalizedHeader 规范化后的表头
 * @returns {string|null} 标准字段名或 null
 */
function findStandardField(normalizedHeader) {
  for (const [field, aliases] of Object.entries(HEADER_MAP)) {
    if (aliases.includes(normalizedHeader)) {
      return field
    }
  }
  return null
}

/**
 * 判断数值字段是否有效（不为空、是数字、大于 0）
 * @param {*} value
 * @returns {boolean}
 */
function isValidNumber(value) {
  if (value === '' || value === null || value === undefined) {
    return false
  }
  const num = Number(value)
  return !isNaN(num) && num > 0
}

/**
 * 判断数值字段是否为 0 或负数
 * @param {*} value
 * @returns {boolean}
 */
function isZeroOrNegative(value) {
  if (value === '' || value === null || value === undefined) {
    return false
  }
  const num = Number(value)
  return !isNaN(num) && num <= 0
}

/**
 * 解析 CSV 文件中的渠道数据
 * @param {File} file 用户选择的 CSV 文件
 * @returns {Promise<{ok: true, rows: Array, skipped: Array, stats: Object} | {ok: false, reason: string, message: string}>}
 */
export async function parseChannelsCsv(file) {
  // 1. 文件大小校验
  if (file.size > MAX_FILE_SIZE) {
    return {
      ok: false,
      reason: 'FILE_TOO_LARGE',
      message: `文件大小超过 2MB限制，当前文件为 ${(file.size / 1024 / 1024).toFixed(2)}MB`
    }
  }

  // 2. 读取文件内容（同步，使用 FileReader）
  const fileContent = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsText(file)
  })

  // 3. 解析 CSV
  // 处理 BOM：移除文件开头的 \ufeff
  const contentWithoutBOM = fileContent.replace(/^\ufeff/, '')
  const parseResult = Papa.parse(contentWithoutBOM, {
    header: false,
    skipEmptyLines: true,
    worker: false
  })

  // 4. 检查解析错误
  if (parseResult.errors && parseResult.errors.length > 0) {
    const criticalError = parseResult.errors.find(e => e.type === 'Quotes' || e.type === 'Delimiter')
    if (criticalError) {
      return {
        ok: false,
        reason: 'PARSE_ERROR',
        message: `CSV 格式错误：${criticalError.message}`
      }
    }
  }

  const data = parseResult.data

  // 5. 空文件校验
  if (!data || data.length === 0) {
    return {
      ok: false,
      reason: 'EMPTY_FILE',
      message: '文件为空'
    }
  }

  // 6. 表头行 + 数据行检查
  const headerRow = data[0]
  const dataRows = data.slice(1)

  if (dataRows.length === 0) {
    return {
      ok: false,
      reason: 'EMPTY_FILE',
      message: '文件中没有数据行'
    }
  }

  // 7. 行数限制校验（不含表头）
  if (dataRows.length > MAX_ROWS) {
    return {
      ok: false,
      reason: 'TOO_MANY_ROWS',
      message: `数据行数超过 ${MAX_ROWS} 行限制，当前 ${dataRows.length} 行`
    }
  }

  // 8. 解析并规范化表头
  const headerIndexMap = {} // 标准字段名 → 列索引
  const requiredFields = ['name', 'spend', 'impressions', 'clicks', 'conversions', 'revenue']

  for (let i = 0; i < headerRow.length; i++) {
    const normalized = normalizeHeader(String(headerRow[i] ?? ''))
    const standardField = findStandardField(normalized)
    if (standardField && !(standardField in headerIndexMap)) {
      headerIndexMap[standardField] = i
    }
  }

  // 9. 检查必需列是否都存在
  for (const field of requiredFields) {
    if (!(field in headerIndexMap)) {
      return {
        ok: false,
        reason: 'INVALID_HEADER',
        message: `缺少必需列：${field}`
      }
    }
  }

  // 10. 遍历数据行，校验并构建结果
  const rows = []
  const skipped = []

  for (let i = 0; i < dataRows.length; i++) {
    const rawRow = dataRows[i]
    const rowNumber = i + 1 // 数据行号从 1 开始（不含表头）

    // 获取各字段值
    const name = rawRow[headerIndexMap.name] ?? ''
    const spend = rawRow[headerIndexMap.spend]
    const impressions = rawRow[headerIndexMap.impressions]
    const clicks = rawRow[headerIndexMap.clicks]
    const conversions = rawRow[headerIndexMap.conversions]
    const revenue = rawRow[headerIndexMap.revenue]

    // 深拷贝 rawRow：确保 skipped.raw 是独立的数组引用，不影响原始数据
    const rawRowCopy = JSON.parse(JSON.stringify(rawRow))

    // 校验 1：渠道名称不能为空
    if (!name || String(name).trim() === '') {
      skipped.push({
        rowNumber,
        raw: rawRowCopy,
        reason: 'MISSING_NAME'
      })
      continue
    }

    // 校验 2：数值字段不能为空或非数字
    const numericFields = [
      { key: 'spend', value: spend, label: '花费' },
      { key: 'impressions', value: impressions, label: '曝光量' },
      { key: 'clicks', value: clicks, label: '点击量' },
      { key: 'conversions', value: conversions, label: '转化数' },
      { key: 'revenue', value: revenue, label: '收入' }
    ]

    let hasNonNumeric = false
    for (const field of numericFields) {
      if (!isValidNumber(field.value) && !isZeroOrNegative(field.value)) {
        // 空字符串或非数字
        hasNonNumeric = true
        break
      }
    }

    if (hasNonNumeric) {
      skipped.push({
        rowNumber,
        raw: rawRowCopy,
        reason: 'NON_NUMERIC'
      })
      continue
    }

    // 校验 3：数值字段不能为 0 或负数
    let hasNegativeOrZero = false
    for (const field of numericFields) {
      if (isZeroOrNegative(field.value)) {
        hasNegativeOrZero = true
        break
      }
    }

    if (hasNegativeOrZero) {
      skipped.push({
        rowNumber,
        raw: rawRowCopy,
        reason: 'NEGATIVE_ZERO'
      })
      continue
    }

    // 校验 4：渠道名称必须在枚举中
    if (!PREDEFINED_CHANNELS.includes(String(name).trim())) {
      skipped.push({
        rowNumber,
        raw: rawRowCopy,
        reason: 'CHANNEL_NOT_ALLOWED'
      })
      continue
    }

    // 所有校验通过，构建有效行
    rows.push(structuredClone({
      name: String(name).trim(),
      spend: Number(spend),
      impressions: Number(impressions),
      clicks: Number(clicks),
      conversions: Number(conversions),
      revenue: Number(revenue)
    }))
  }

  // 11. 返回结果
  return {
    ok: true,
    rows,
    skipped,
    stats: {
      total: dataRows.length,
      valid: rows.length,
      skipped: skipped.length
    }
  }
}

export default {
  parseChannelsCsv,
  PREDEFINED_CHANNELS
}
