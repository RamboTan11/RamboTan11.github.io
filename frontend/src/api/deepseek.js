/**
 * DeepSeek API Client
 * 封装 DeepSeek API 调用，支持超时和重试
 */

const DEFAULT_TIMEOUT = 60000 // 60秒
const MAX_RETRIES = 2

/**
 * 解析 AI 响应中的 JSON 内容
 * @param {string} content 原始文本内容
 * @returns {Object|null} 解析后的 JSON 对象
 */
function parseJsonFromContent(content) {
  // 尝试提取 JSON 代码块
  const jsonBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (jsonBlockMatch) {
    try {
      return JSON.parse(jsonBlockMatch[1].trim())
    } catch (e) {
      // 继续尝试其他方式
    }
  }

  // 尝试直接解析（去除可能的前缀文字）
  const trimmed = content.trim()
  if (trimmed.startsWith('{')) {
    try {
      // 找到第一个 { 到最后一个 } 之间的内容
      const firstBrace = trimmed.indexOf('{')
      const lastBrace = trimmed.lastIndexOf('}')
      if (lastBrace > firstBrace) {
        return JSON.parse(trimmed.substring(firstBrace, lastBrace + 1))
      }
    } catch (e) {
      // 继续
    }
  }

  return null
}

/**
 * 调用 DeepSeek API
 * @param {Object} options 调用选项
 * @param {Array} options.messages 消息数组
 * @param {string} options.apiKey API Key
 * @param {string} [options.baseUrl='https://api.deepseek.com'] API Base URL
 * @param {string} [options.model='deepseek-chat'] 模型名称
 * @param {number} [options.timeout=60000] 超时时间（毫秒）
 * @param {number} [options.retries=2] 最大重试次数
 * @param {Function} [options.onProgress] 进度回调 (progress: 0-100, text: string)
 * @returns {Promise<Object>} 解析后的响应数据
 */
export async function callDeepSeek({
  messages,
  apiKey,
  baseUrl = 'https://api.deepseek.com',
  model = 'deepseek-chat',
  timeout = DEFAULT_TIMEOUT,
  retries = MAX_RETRIES,
  onProgress = null
}) {
  if (!apiKey) {
    throw new Error('API Key 不能为空，请在设置中配置您的 DeepSeek API Key')
  }

  const url = `${baseUrl}/chat/completions`

  let lastError = null

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), timeout)

      if (onProgress) onProgress(5, '建立连接...')

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages,
          thinking: { type: 'enabled' },
          reasoning_effort: 'high',
          stream: false
        }),
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        const errorMsg = errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`

        if (response.status === 401) {
          throw new Error('API Key 无效，请检查您的 API Key 是否正确')
        } else if (response.status === 429) {
          throw new Error('请求频率超限，请稍后再试')
        } else {
          throw new Error(`API 调用失败: ${errorMsg}`)
        }
      }

      if (onProgress) onProgress(20, '服务器已响应，解析 JSON...')

      const data = await response.json()

      if (!data.choices || !data.choices[0]?.message?.content) {
        throw new Error('API 返回数据格式异常')
      }

      const content = data.choices[0].message.content

      // 尝试解析 JSON
      const jsonData = parseJsonFromContent(content)

      if (onProgress) onProgress(60, '正在渲染报告...')

      if (jsonData) {
        return jsonData
      }

      // 如果无法解析 JSON，返回原始内容
      return {
        raw: content,
        summary: content.substring(0, 200) + (content.length > 200 ? '...' : '')
      }

    } catch (e) {
      lastError = e

      // 如果是用户中止（超时），继续重试
      // 如果是最后一次尝试，不再重试
      if (attempt < retries && !e.message.includes('abort')) {
        console.warn(`[DeepSeek] 调用失败，${attempt + 1}/${retries} 次重试:`, e.message)
        if (onProgress) onProgress(5, `连接失败，正在重试（${attempt + 1}/${retries}）...`)
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1))) // 递增延迟
        continue
      }
    }
  }

  throw lastError || new Error('DeepSeek API 调用失败')
}

/**
 * 构建营销分析报告的 prompt
 * @param {Object} params 分析参数
 * @returns {Array} 消息数组
 */
export function buildMarketingReportPrompt({
  startDate,
  endDate,
  channels,
  dimensions = []
}) {
  // 维度映射：id → 报告字段名
  const dimensionFieldMap = {
    summary: 'summary: 总体概述（字符串）',
    funnel: 'funnel: 漏斗分析（包含曝光→点击→转化的过程描述和分析）',
    roi: 'roi: ROI分析（各渠道及整体ROI评估）',
    channel: 'channel: 渠道效果（各渠道的 spend/impressions/clicks/conversions/revenue 对比）',
    insights: 'insights: 核心发现（数组，每个元素是字符串，最多5条）',
    suggestions: 'suggestions: 优化建议（数组，每个元素包含 title, description, priority）',
    metrics: 'metrics: 核心指标汇总（对象，包含 totalSpend, totalRevenue, overallROI, ctr, cvr, cpa）'
  }

  // 动态生成需要输出的字段列表
  const selectedDimensions = dimensions.length > 0 ? dimensions : Object.keys(dimensionFieldMap)
  const fieldsList = selectedDimensions
    .filter(id => dimensionFieldMap[id])
    .map(id => `- ${dimensionFieldMap[id]}`)
    .join('\n   ')

  const systemPrompt = `你是一位资深营销数据分析专家，擅长从多维度分析营销活动效果。

【重要约束】
1. 报告标题必须统一为「营销活动分析报告」
2. 输出必须是严格 JSON 格式，只包含以下字段：
   ${fieldsList}
3. 不要输出任何非 JSON 的解释性文字
4. 所有数值使用数字类型，不要使用字符串`

  const channelData = channels.map(ch => {
    const spend = typeof ch.spend === 'number' ? ch.spend : 0
    const impressions = typeof ch.impressions === 'number' ? ch.impressions : 0
    const clicks = typeof ch.clicks === 'number' ? ch.clicks : 0
    const conversions = typeof ch.conversions === 'number' ? ch.conversions : 0
    const revenue = typeof ch.revenue === 'number' ? ch.revenue : 0
    const roi = spend > 0 ? (revenue / spend).toFixed(2) : 0
    return {
      name: ch.name,
      spend,
      impressions,
      clicks,
      conversions,
      revenue,
      roi
    }
  })

  const totalSpend = channelData.reduce((sum, ch) => sum + ch.spend, 0)
  const totalRevenue = channelData.reduce((sum, ch) => sum + ch.revenue, 0)
  const totalClicks = channelData.reduce((sum, ch) => sum + ch.clicks, 0)
  const totalConversions = channelData.reduce((sum, ch) => sum + ch.conversions, 0)
  const totalImpressions = channelData.reduce((sum, ch) => sum + ch.impressions, 0)

  const dimensionNames = {
    summary: '摘要',
    funnel: '漏斗分析',
    roi: 'ROI分析',
    channel: '渠道效果',
    insights: '关键洞察',
    suggestions: '优化建议',
    metrics: '核心指标'
  }
  const selectedNames = selectedDimensions.map(id => dimensionNames[id] || id).join('、')

  const userPrompt = `请生成一份专业的营销活动数据分析报告。

【基本信息】
- 分析周期：${startDate} 至 ${endDate}
- 已选分析维度：${selectedNames}

【渠道数据】
${JSON.stringify(channelData, null, 2)}

【汇总数据】
- 总花费：¥${totalSpend.toLocaleString()}
- 总收入：¥${totalRevenue.toLocaleString()}
- 总曝光：${totalImpressions.toLocaleString()}
- 总点击：${totalClicks.toLocaleString()}
- 总转化：${totalConversions}

请严格按照 JSON 格式输出，只包含已选维度的字段，不要添加额外字段。`

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ]
}

export default {
  callDeepSeek,
  buildMarketingReportPrompt
}
