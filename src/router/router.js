import { createWebHistory, createRouter } from 'vue-router';

const routes = [
  {
    path: '/expense/arrangement',
    name: 'ExpenseArrangement',
    component: () => import('../components/pages/ExpenseArrangement.vue')
  },
  {
    path: '/expense/fieldExpenditureManagement',
    name: 'fieldExpenditureManagement',
    component: () => import('../views/場域支出管理/fieldExpenditureManagement.vue')
  },
  {
    path: '/expense/BudgetManagement',
    name: 'BudgetManagement',
    component: () => import('../views/場域預算管理/BudgetManagement.vue')
  },
  {
    path: '/expense/BudgetManagementCreateEdit',
    name: 'BudgetManagementCreateEdit',
    component: () => import('../views/場域預算管理/場域預算管理編輯頁面/BudgetManagementCreateEdit.vue')
  },
  {
    path: '/expense/ShowToast',
    name: 'ShowToast',
    component: () => import('../components/場域預算管理子元件/BudgeShowToast.vue')
  },
  {
    path: '/',
    name: 'ExpenditureExecution',
    component: () => import('../views/支出執行總覽/ExpenditureExecution.vue')
  },
  {
    path: '/expense/ExpenditureExecutiondDtail',
    name: 'ExpenditureExecutiondDtail',
    component: () => import('../views/支出執行總覽/支出執行總覽詳細頁面/ExpenditureExecutiondDtail.vue')
  },
  {
    path: '/expense/ExpenditureExecutionChart',
    name: 'ExpenditureExecutionChart',
    component: () => import('../components/支出執行總覽子元件/ExpenditureExecutionChart.vue')
  },
  {
    path: '/expense/ExpenditureExecutionChartDtail',
    name: 'ExpenditureExecutionChartDtail',
    component: () => import('../components/支出執行總覽子元件/ExpenditureExecutionChartDtail.vue')
  },
  {
    path: '/expense/ExpenditureExecutionForm',
    name: 'ExpenditureExecutionForm',
    component: () => import('../components/支出執行總覽子元件/ExpenditureExecutionForm.vue')
  },
  {
    path: '/expense/ProcessingCost',
    name: 'ProcessingCost',
    component: () => import('../views/單位處理成本/ProcessingCost.vue')
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../components/pages/NotFoundPage.vue')
  }
  
];

const router = createRouter({
  history: createWebHistory('/tycgexpense/'),
  routes
});

export default router;
