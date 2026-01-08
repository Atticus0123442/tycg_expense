<template>
    <div class="w-full px-4 md:px-6 lg:px-8" style="background: #FFFF;">
        <div class="header">
            <div>
                <h1>場域預算管理</h1>
                <p>{{ headerSubtitle }}</p>
            </div>
        </div>

        <div class="content">
            <div v-if="currentView === 'summary'">
                <div class="search-section">
                    <div class="search-row">
                        <div class="search-field">
                            <label class="search-label">場域名稱</label>
                            <select v-model="filters.venue"
                                class="search-select border border-[var(--border-color)] rounded px-10 py-12 focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]">
                                <option value="">請選擇場域</option>
                                <option v-for="v in uniqueVenueNames" :key="v" :value="v">{{ v }}</option>
                            </select>
                        </div>
                        <button class="btn btn-primary" @click="applyFilters">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                                stroke-linejoin="round" style="margin-right: 5px;">
                                <circle cx="11" cy="11" r="8"></circle>
                                <path d="m21 21-4.35-4.35"></path>
                            </svg>
                            搜尋
                        </button>
                    </div>
                </div>

                <div class="filter-section">
                    <div class="type-buttons">
                        <button class="type-btn" :class="{ active: filters.type === '' }"
                            @click="filters.type = ''">全部</button>
                        <button v-for="type in ['BOT', 'ROT', 'OT', 'OTR', 'OTPIP']" :key="type" class="type-btn"
                            :class="{ active: filters.type === type }" @click="filters.type = type">
                            {{ type }}
                        </button>
                    </div>
                </div>

                <div class="table-container">
                    <table class="w-full">
                        <thead>
                            <tr>
                                <th class="text-left w-1/3">場域</th>
                                <th class="text-left w-1/3">類型</th>
                                <th class="w-1/3" style="text-align: center;">操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(venue, index) in paginatedVenues" :key="venue.orgName">
                                <td>{{ venue.orgName }}</td>
                                <td>
                                    <span class="type-badge" :class="venue.typeCode.toLowerCase()">{{ venue.typeCode
                                    }}</span>
                                </td>
                                <td class="text-center">
                                    <div class="action-buttons">
                                        <button class="btn-small btn-edit "
                                            @click="showDetailView(venue, true)">編輯</button>
                                        <button class="btn-small btn-view"
                                            @click="showDetailView(venue, false)">檢視</button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div v-if="filteredVenues.length === 0" class="no-results">
                    找不到符合條件的場域
                </div>

                <div class="pagination" v-if="totalPages > 1">
                    <div class="pagination-info">
                        顯示 {{ startItem }} - {{ endItem }} 筆，共 {{ filteredVenues.length }} 筆
                    </div>
                    <button class="page-btn" :disabled="currentPage === 1" @click="currentPage--">上一頁</button>
                    <template v-for="page in visiblePages" :key="page">
                        <span v-if="page === -1" style="padding: 0 8px;">...</span>
                        <button v-else class="page-btn" :class="{ active: page === currentPage }"
                            @click="currentPage = page">
                            {{ page }}
                        </button>
                    </template>
                    <button class="page-btn" :disabled="currentPage === totalPages" @click="currentPage++">下一頁</button>
                </div>
            </div>

        </div>

        <div class="toast" :class="[{ show: toast.show }, showToastTransition(toast.show)]">
            {{ toast.message }}
        </div>
        <!-- <BudgeShowToast :is-visible="showtoast" :message="message" @close="showtoast = false" /> -->
    </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';

import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { BudgetStore } from '../../store/base.js';
import BudgeShowToast from '../../components/場域預算管理子元件/BudgeShowToast.vue';
const store = BudgetStore();

const { currentPage_store, filters_venue, filters_type } = storeToRefs(store);


const router = useRouter(); // 這是用來執行跳轉動作的

// --- 1. 資料與狀態 ---
const venues = ref([]);

// 產生一些預設資料用於測試
// venues.value.forEach(venue => {
//     const caseNo = `${venue.type}-${venue.orgName}-2025-001`;
//     if (venue.type === 'BOT') {
//         venue.yearlyBudgets.push({ year: '2025', caseNo, remark: 'BOT測試', 中央補助: 20000000, 地方編列: 15000000 });
//     }
// });

const currentView = ref('summary');
const isEditMode = ref(false);
const currentVenue = ref(null);
const filters = reactive({ venue: '', type: '' });
const currentPage = ref(1);
const itemsPerPage = 10;
const toast = reactive({ show: false, message: '' });
const message = ref("");
const showtoast = ref(false);

// --- 2. 計算屬性 (搜尋與分頁) ---
const uniqueVenueNames = computed(() => venues.value.map(v => v.orgName));

const headerSubtitle = computed(() => {
    if (currentView.value === 'summary') return '總表概覽 - 點擊「編輯」或「檢視」查看詳細資料';
    return `${currentVenue.value?.name} - ${isEditMode.value ? '編輯模式' : '檢視模式'}`;
});

const filteredVenues = computed(() => {
    return venues.value.filter(v => {
        if (filters.venue && v.orgName !== filters.venue) return false;
        if (filters.type && v.typeCode !== filters.type) return false;
        return true;
    });
});

const totalPages = computed(() => Math.ceil(filteredVenues.value.length / itemsPerPage));
const startItem = computed(() => (currentPage.value - 1) * itemsPerPage + 1);
const endItem = computed(() => Math.min(currentPage.value * itemsPerPage, filteredVenues.value.length));
const paginatedVenues = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage;
    return filteredVenues.value.slice(start, start + itemsPerPage);
});
const visiblePages = computed(() => {
    const total = totalPages.value;
    const current = currentPage.value;
    if (total <= 1) return [];
    const pages = [1];
    if (current > 3) pages.push(-1);
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
        pages.push(i);
    }
    if (current < total - 2) pages.push(-1);
    if (total > 1) pages.push(total);
    return pages;
});



// --- 3. 操作方法 ---

// 顯示 Toast
const showToast = (messages) => {
    toast.message = messages;
    toast.show = true;
    message.value = messages;
    showtoast.value = true;
    setTimeout(() => toast.show = false, 3000);
};

// 列表操作
const applyFilters = () => currentPage.value = 1;
const showDetailView = (venue, edit) => {
    currentVenue.value = venue;
    isEditMode.value = edit;
    currentView.value = 'detail';
    console.log("venue", venue);
    currentPage_store.value = currentPage.value;
    filters_venue.value = filters.venue;
    filters_type.value = filters.type;
    router.push({
        path: '/expense/BudgetManagementCreateEdit', // 目標路徑
        state: {
            isEditMode: edit ? 'edit' : 'view',
            currentView: 'detail',
            currentVenue: JSON.stringify(venue)
        },
        // query: {
        //     currentVenue: JSON.stringify(venue.orgName + venue.typeCode)
        // },
    });
};

//API讀取
async function loadvenues() {
    try {
        const res = await fetch(`/tycg/api/budgetmanagement/list`)
        if (!res.ok) throw new Error('伺服器錯誤')
        const json = await res.json()
        venues.value = json.dataList
        console.log(venues.value)
    } catch (err) {
        console.error('讀取venues失敗：', err)
        venues.value = []
    }
}

//onMounted掛勾
onMounted(() => {
    loadvenues();
    if (currentPage_store.value) {
        // currentPage.value = currentPage_store.value
    }
    if (filters_venue.value) {
        filters.venue = filters_venue.value
    }
    if (filters_type.value) {
        filters.type = filters_type.value
    }
})
//watch監聽
watch(() => filters.type, () => {
    if (filters.type === "") {
        showToast('已篩選: 全部');
        return;
    }
    showToast('已篩選: ' + filters.type);
    currentPage.value = 1;
});
watch(() => filters.venue, () => {
    currentPage.value = 1;
});
const basicToast =
    'fixed bottom-[20px] right-[20px] bg-[var(--primary-color)] text-white py-4 px-6 rounded-lg shadow-[var(--shadow-lg)] flex items-center gap-3 transition-transform duration-300 ease-out z-[1001]';
const toastHide = 'translate-x-[400px]';
const toastShow = 'translate-x-0';

function showToastTransition(toast) {
    if (toast) return `${basicToast} ${toastShow}`;
    return `${basicToast} ${toastHide}`;
}
</script>

<style scoped>
@import "tailwindcss";

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Microsoft JhengHei', 'PingFang TC', Arial, sans-serif;
}

:root {
    --primary-color: #1976d2;
    --primary-light: #e3f2fd;
    --primary-dark: #1565c0;
    --secondary-color: #2196f3;
    --accent-color: #ff9800;
    --accent-color-light: #fdbc5a;
    --success-color: #4caf50;
    --warning-color: #ff9800;
    --error-color: #f44336;
    --text-primary: #333333;
    --text-secondary: #666666;
    --border-color: #e0e0e0;
    --background-color: #f5f5f5;
    --card-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    --hover-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

body {
    background: var(--background-color);
    padding: 0;
    color: var(--text-primary);
    line-height: 1.6;
}

/* 佈局樣式 */
.container {
    max-width: 1400px;
    margin: 0 auto;
    background: white;
    border-radius: 8px;
    box-shadow: var(--card-shadow);
    overflow: hidden;
}

.header {
    background: var(--primary-color);
    color: white;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.header h1 {
    font-size: 24px;
    margin-bottom: 5px;
}

.header p {
    opacity: 0.9;
    font-size: 14px;
}

.content {
    padding: 20px;
}

/* 列表頁樣式 (保留) */
.search-section {
    background: var(--primary-light);
    padding: 20px;
    border-radius: 8px;
    margin-bottom: 20px;
}

.search-row {
    display: flex;
    align-items: end;
    gap: 15px;
    flex-wrap: wrap;
}

.search-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
    flex: 1;
    min-width: 250px;
}

.search-label {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-secondary);
}

.search-select {
    padding: 10px 12px;
    border-radius: 4px;
    width: 100%;
    font-size: 16px;
    transition: border-color 0.3s, box-shadow 0.3s;
    background: white;
}

.filter-section {
    margin-bottom: 20px;
    padding: 15px 0;
    text-align: center;
}

.type-buttons {
    display: flex;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
}

.type-btn {
    padding: 8px 16px;
    border: 1px solid var(--border-color);
    background: white;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    transition: all 0.3s;
    font-weight: 500;
}

.type-btn:hover {
    background: var(--primary-light);
    transform: translateY(-1px);
}

.type-btn.active {
    background: var(--primary-color);
    color: white;
    border-color: var(--primary-color);
    box-shadow: 0 2px 5px rgba(25, 118, 210, 0.3);
}

/* 表格樣式 */
.table-container {
    margin: 0 1% 20px;
    overflow-x: auto;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

table {
    width: 100%;
    border-collapse: collapse;
}

th,
td {
    padding: 12px 15px;
    text-align: left;
    /* border-bottom: 1px solid var(--border-color); */
}

th {
    /* background: #f8f9fa; */
    font-weight: 700;
    /* color: var(--text-primary); */
    position: sticky;
    top: 0;
    z-index: 10;
}

/* tr:hover {
    background: #f8f9fa;
} */

.type-badge {
    display: inline-block;
    padding: 6px 12px;
    border-radius: 14px;
    font-size: 12px;
    font-weight: 600;
    text-align: center;
    min-width: 50px;
}

.type-badge.bot {
    background: var(--primary-light);
    color: var(--primary-dark);
}

.type-badge.rot {
    background: #f3e5f5;
    color: #7b1fa2;
}

.type-badge.ot {
    background: #e8f5e8;
    color: #2e7d32;
}

.type-badge.otr {
    background: #fff3e0;
    color: #ef6c00;
}

.type-badge.otpip {
    background: #fce4ec;
    color: #c2185b;
}

/* 按鈕樣式 (全域) */
.btn {
    padding: 10px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.btn-primary {
    background: var(--primary-color);
    color: white;
}

.btn-primary:hover {
    background: var(--primary-dark);
    transform: translateY(-1px);
    box-shadow: var(--hover-shadow);
}

.btn-small {
    padding: 8px 14px;
    font-size: 14px;
    border-radius: 4px;
    border: none;
    cursor: pointer;
    transition: all 0.3s;
    font-weight: 600;
    min-width: 70px;
    /* text-align: center; */
}

.btn-edit {
    /* background: var(--accent-color); */
    color: white;
    /* @apply hover:shadow-[inset_0_0_0_999px_rgba(var(--hover-shadow))]; */
    @apply bg-[var(--accent-color)] hover:bg-[var(--accent-color-light)] text-white rounded transition duration-300
}

.btn-view {
    background: var(--secondary-color);
    color: white;
    /* @apply hover:shadow-[inset_0_0_0_999px_rgba(var(--hover-shadow))]; */
    @apply bg-[var(--secondary-color)] hover:bg-[var(--secondary-color-light)] text-white rounded transition duration-300
}

.action-buttons {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;

}

/* 分頁 */
.pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    margin-top: 20px;
}

.page-btn {
    padding: 8px 12px;
    border: 1px solid var(--border-color);
    background: white;
    cursor: pointer;
    border-radius: 4px;
    font-size: 14px;
    min-width: 40px;
    text-align: center;
}

.page-btn.active {
    background: var(--primary-color);
    color: white;
    border-color: var(--primary-color);
}

.page-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

/* 提示訊息 */
.toast {
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: var(--primary-color);
    color: white;
    padding: 12px 20px;
    border-radius: 4px;
    box-shadow: var(--card-shadow);
    /* z-index: 3000;
    display: none;
    opacity: 0;
    transition: opacity 0.3s; */

}

.toast.show {
    /* display: block;
    opacity: 1; */
}

.no-results {
    text-align: center;
    padding: 20px;
    color: var(--text-secondary);
    background: #f9f9f9;
    border-radius: 8px;
}

/* 響應式微調 */
@media (max-width: 768px) {
    .search-row {
        flex-direction: column;
        align-items: stretch;
    }

    .action-buttons {
        flex-direction: column;
        gap: 8px;
    }
}
</style>