import { createRouter, createWebHistory } from 'vue-router'
import PageInput from '../views/PageInput.vue'
import PageReport from '../views/PageReport.vue'
import PageHistory from '../views/PageHistory.vue'
import PageCompare from '../views/PageCompare.vue'

const routes = [
  {
    path: '/',
    name: 'input',
    component: PageInput
  },
  {
    path: '/report',
    name: 'report',
    component: PageReport
  },
  {
    path: '/history',
    name: 'history',
    component: PageHistory
  },
  {
    path: '/compare',
    name: 'compare',
    component: PageCompare
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
