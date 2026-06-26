/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { callDeepSeek, buildMarketingReportPrompt } from '../api/deepseek.js'

describe('deepseek.js', () => {
  describe('buildMarketingReportPrompt', () => {
    it('should build correct prompt structure', () => {
      const result = buildMarketingReportPrompt({
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        channels: [
          { name: '搜索引擎', spend: 5000, impressions: 50000, clicks: 2500, conversions: 100, revenue: 30000 }
        ],
        dimensions: ['summary', 'channel', 'insights']
      })

      expect(result).toBeInstanceOf(Array)
      expect(result.length).toBe(2)
      expect(result[0].role).toBe('system')
      expect(result[1].role).toBe('user')
    })

    it('should include JSON output instructions in system prompt', () => {
      const result = buildMarketingReportPrompt({
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        channels: [],
        dimensions: ['summary']
      })

      const systemPrompt = result[0].content
      expect(systemPrompt).toContain('JSON')
      expect(systemPrompt).toContain('营销活动分析报告')
    })

    it('should include channel data in user prompt', () => {
      const channels = [
        { name: '搜索引擎', spend: 5000, impressions: 50000, clicks: 2500, conversions: 100, revenue: 30000 }
      ]

      const result = buildMarketingReportPrompt({
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        channels,
        dimensions: ['summary', 'channel']
      })

      const userPrompt = result[1].content
      expect(userPrompt).toContain('2024-01-01')
      expect(userPrompt).toContain('2024-01-31')
      expect(userPrompt).toContain('搜索引擎')
    })

    it('should handle empty dimensions (use all fields)', () => {
      const result = buildMarketingReportPrompt({
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        channels: []
      })

      expect(result).toBeInstanceOf(Array)
      expect(result.length).toBe(2)
    })
  })

  describe('callDeepSeek', () => {
    it('should throw error when API key is empty', async () => {
      await expect(callDeepSeek({
        messages: [],
        apiKey: ''
      })).rejects.toThrow('API Key 不能为空')
    })

    it('should throw error with clear message for 401', async () => {
      // Mock fetch to return 401
      global.fetch = async () => {
        return {
          ok: false,
          status: 401,
          statusText: 'Unauthorized',
          json: async () => ({ error: { message: 'Invalid API key' } })
        }
      }

      await expect(callDeepSeek({
        messages: [],
        apiKey: 'invalid-key',
        baseUrl: 'https://api.deepseek.com',
        model: 'deepseek-chat'
      })).rejects.toThrow('API Key 无效')
    })

    it('should throw error with clear message for 429', async () => {
      global.fetch = async () => {
        return {
          ok: false,
          status: 429,
          statusText: 'Too Many Requests',
          json: async () => ({})
        }
      }

      await expect(callDeepSeek({
        messages: [],
        apiKey: 'valid-key',
        baseUrl: 'https://api.deepseek.com',
        model: 'deepseek-chat'
      })).rejects.toThrow('请求频率超限')
    })

    it('should return parsed JSON from response', async () => {
      const mockJsonData = {
        summary: 'Test summary',
        insights: ['Insight 1'],
        suggestions: [],
        metrics: { totalSpend: 1000 }
      }

      global.fetch = async () => {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            choices: [{
              message: {
                content: `\`\`\`json\n${JSON.stringify(mockJsonData)}\n\`\`\``
              }
            }]
          })
        }
      }

      const result = await callDeepSeek({
        messages: [],
        apiKey: 'valid-key',
        baseUrl: 'https://api.deepseek.com',
        model: 'deepseek-chat'
      })

      expect(result).toEqual(mockJsonData)
    })

    it('should return raw content when JSON parsing fails', async () => {
      global.fetch = async () => {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            choices: [{
              message: {
                content: 'This is plain text response without JSON'
              }
            }]
          })
        }
      }

      const result = await callDeepSeek({
        messages: [],
        apiKey: 'valid-key',
        baseUrl: 'https://api.deepseek.com',
        model: 'deepseek-chat'
      })

      expect(result).toHaveProperty('raw')
      expect(result.raw).toContain('plain text response')
    })
  })
})
