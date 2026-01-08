import { defineStore } from 'pinia';
import { ref } from 'vue'; // ⚠️ 修正重點：必須引入 ref

export const useBaseStore = defineStore('base', {
  state: () => ({
    test: '我是TYCG'
  }),

  getters: {},

  actions: {
    /** 更新Test */
    updateTest(value) {
      this.test = value;
    }
  }
});

export const useShowTips = defineStore('toast', {
  state: () => ({
    showFlag: false,
    msgText: ''
  }),

  getters: {},

  actions: {
    showToast(showText, timeLast) {
      this.msgText = showText;
      this.showFlag = true;
      setTimeout(() => {
        this.showFlag = false;
      }, timeLast);
    }
  }
});

export const BudgetStore = defineStore('BudgetStore', () => {
  
  // --- State (資料) ---
  const currentPage_store = ref(0);
  const filters_venue = ref('');
  const filters_type = ref('');

  // --- Getters (計算屬性) ---


  // --- Actions ---
  function resetPage() {
    currentPage_store.value = 1;
  }

  // 非同步 Action 範例 (模擬 API 請求)


  // 必須回傳想要暴露出去的屬性
  return { currentPage_store ,filters_venue,filters_type};
})
