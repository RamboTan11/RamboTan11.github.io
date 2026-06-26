/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { getData, setData, getSettings, setSettings, getReports, addReport, deleteReport, clearAll } from '../utils/storage.js'

describe('storage.js', () => {
  beforeEach(() => {
    // 彻底清空 localStorage，确保测试隔离
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('getData', () => {
    it('should return default state when localStorage is empty', () => {
      const data = getData()
      expect(data).toBeDefined()
      expect(data.schemaVersion).toBe(1)
      expect(data.settings).toBeDefined()
      expect(data.settings.apiKey).toBe('')
      expect(data.reports).toEqual([])
    })

    it('should return parsed data from localStorage', () => {
      const testData = {
        schemaVersion: 1,
        settings: { apiKey: 'test-key', baseUrl: 'https://test.com', model: 'test-model' },
        reports: [{ id: '1', title: 'Test' }]
      }
      localStorage.setItem('domi-assistant', JSON.stringify(testData))

      const data = getData()
      expect(data.settings.apiKey).toBe('test-key')
      expect(data.settings.baseUrl).toBe('https://test.com')
      expect(data.reports.length).toBe(1)
    })

    it('should handle JSON parse errors gracefully', () => {
      localStorage.setItem('domi-assistant', 'invalid json')

      const data = getData()
      expect(data).toBeDefined()
      expect(data.schemaVersion).toBe(1)
      expect(data.settings).toBeDefined()
    })
  })

  describe('setData', () => {
    it('should save data to localStorage', () => {
      const testData = {
        schemaVersion: 1,
        settings: { apiKey: 'new-key' },
        reports: []
      }

      const result = setData(testData)
      expect(result).toBe(true)

      const stored = localStorage.getItem('domi-assistant')
      expect(stored).toBeTruthy()

      const parsed = JSON.parse(stored)
      expect(parsed.settings.apiKey).toBe('new-key')
    })

    it('should handle localStorage errors gracefully', () => {
      // 使用 vi.spyOn 替代 monkey-patch，确保隔离
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        const err = new Error('QuotaExceeded')
        err.name = 'QuotaExceededError'
        throw err
      })

      const result = setData({ test: 1 })
      expect(result).toBe(false)

      vi.restoreAllMocks()
    })
  })

  describe('getSettings / setSettings', () => {
    it('should return default settings when none exist', () => {
      const settings = getSettings()
      expect(settings.apiKey).toBe('')
      expect(settings.baseUrl).toBe('https://api.deepseek.com')
      expect(settings.model).toBe('deepseek-chat')
    })

    it('should save and retrieve settings', () => {
      const newSettings = {
        apiKey: 'my-api-key',
        baseUrl: 'https://custom.api.com',
        model: 'custom-model'
      }

      const saved = setSettings(newSettings)
      expect(saved).toBe(true)

      const retrieved = getSettings()
      expect(retrieved.apiKey).toBe('my-api-key')
      expect(retrieved.baseUrl).toBe('https://custom.api.com')
      expect(retrieved.model).toBe('custom-model')
    })

    it('should merge settings with defaults', () => {
      setSettings({ apiKey: 'partial-key' })
      const settings = getSettings()
      expect(settings.apiKey).toBe('partial-key')
      expect(settings.baseUrl).toBe('https://api.deepseek.com') // Default
    })
  })

  describe('reports', () => {
    it('should return empty array when no reports exist', () => {
      const reports = getReports()
      expect(Array.isArray(reports)).toBe(true)
      expect(reports.length).toBe(0)
    })

    it('should add a report', () => {
      const report = {
        title: 'Test Report',
        channels: [{ name: '搜索引擎', spend: 1000 }],
        metrics: { totalSpend: 1000 }
      }

      const result = addReport(report)
      expect(result).toBe(true)

      const reports = getReports()
      expect(reports.length).toBe(1)
      expect(reports[0].title).toBe('Test Report')
      expect(reports[0].id).toBeDefined()
      expect(reports[0].createdAt).toBeDefined()
    })

    it('should limit reports to 50', () => {
      // Add 51 reports
      for (let i = 0; i < 51; i++) {
        addReport({ title: `Report ${i}` })
      }

      const reports = getReports()
      expect(reports.length).toBe(50)
      // First report should be removed
      expect(reports[0].title).toBe('Report 1')
    })

    it('should delete a report', () => {
      // 写入并立即读取，确保 localStorage 完全同步
      const reportId = 'test-report-id-' + Date.now()
      const data = {
        schemaVersion: 1,
        settings: { apiKey: '', baseUrl: 'https://api.deepseek.com', model: 'deepseek-chat' },
        reports: [{ id: reportId, title: 'To Delete', createdAt: new Date().toISOString() }]
      }
      localStorage.setItem('domi-assistant', JSON.stringify(data))

      const result = deleteReport(reportId)
      expect(result).toBe(true)

      const remaining = getReports()
      expect(remaining.length).toBe(0)
    })

    it('should return false when deleting non-existent report', () => {
      const result = deleteReport('non-existent-id')
      expect(result).toBe(false)
    })
  })

  describe('clearAll', () => {
    it('should clear all data', () => {
      setData({ test: 'data' })
      const result = clearAll()
      expect(result).toBe(true)

      const stored = localStorage.getItem('domi-assistant')
      expect(stored).toBeNull()
    })
  })

  describe('migration', () => {
    it('should migrate old data structure with top-level apiKey', () => {
      // 模拟老版本数据（top-level apiKey，无 schemaVersion）
      const oldData = {
        apiKey: 'old-key',
        reports: [{ title: 'Old Report' }]
      }
      localStorage.setItem('domi-assistant', JSON.stringify(oldData))

      const data = getData()
      expect(data.schemaVersion).toBe(1)
      expect(data.settings.apiKey).toBe('old-key')
    })

    it('should migrate old data with partial settings', () => {
      // 老版本只有 baseUrl，没有 model
      const oldData = {
        apiKey: 'key-v1',
        reports: [],
        settings: {
          baseUrl: 'https://custom.com'
        }
      }
      localStorage.setItem('domi-assistant', JSON.stringify(oldData))

      const data = getData()
      expect(data.schemaVersion).toBe(1)
      expect(data.settings.apiKey).toBe('key-v1')
      expect(data.settings.baseUrl).toBe('https://custom.com')
      expect(data.settings.model).toBe('deepseek-chat') // 新默认值
    })
  })
})
