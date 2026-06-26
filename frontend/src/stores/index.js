import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import storage from '../utils/storage'

export const useAppStore = defineStore('app', () => {
  // Settings
  const settings = ref(storage.getSettings())

  // Reports
  const reports = ref(storage.getReports())

  // Current Report
  const currentReport = ref(null)

  // Compare Reports
  const compareReports = ref([])

  // Loading State
  const isLoading = ref(false)
  const loadingText = ref('')

  // Error State
  const error = ref(null)

  // Selected template
  const selectedTemplate = ref('comprehensive')

  // Selected dimensions
  const selectedDimensions = ref(['funnel', 'roi'])

  // Input data
  const inputData = ref({
    startDate: '',
    endDate: '',
    channels: []
  })

  // Computed
  const hasApiKey = computed(() => !!settings.value.apiKey)

  // Actions
  function updateSettings(newSettings) {
    settings.value = {
      ...settings.value,
      ...newSettings
    }
    storage.setSettings(settings.value)
  }

  function saveReport(report) {
    const saved = storage.addReport(report)
    if (saved) {
      reports.value = storage.getReports()
    }
    return saved
  }

  function removeReport(reportId) {
    const success = storage.deleteReport(reportId)
    if (success) {
      reports.value = storage.getReports()
    }
    return success
  }

  function getReport(reportId) {
    return storage.getReportById(reportId)
  }

  function setLoading(loading, text = '') {
    isLoading.value = loading
    loadingText.value = text
  }

  function setError(err) {
    error.value = err
  }

  function clearError() {
    error.value = null
  }

  function setCurrentReport(report) {
    currentReport.value = report
  }

  function setCompareReports(reportList) {
    compareReports.value = reportList
  }

  function setInputData(data) {
    inputData.value = data
  }

  function setSelectedTemplate(template) {
    selectedTemplate.value = template
  }

  function setSelectedDimensions(dimensions) {
    selectedDimensions.value = dimensions
  }

  return {
    // State
    settings,
    reports,
    currentReport,
    compareReports,
    isLoading,
    loadingText,
    error,

    // Computed
    hasApiKey,

    // Actions
    updateSettings,
    saveReport,
    removeReport,
    getReport,
    setLoading,
    setError,
    clearError,
    setCurrentReport,
    setCompareReports,
    setInputData,
    setSelectedTemplate,
    setSelectedDimensions
  }
})
