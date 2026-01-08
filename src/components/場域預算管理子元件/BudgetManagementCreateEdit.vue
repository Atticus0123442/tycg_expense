<template>
    <div class="detail-view-active">
        <div class="detail-header">
            <div class="detail-title">{{ venue?.orgName }}</div>
            <span class="mode-badge" :class="isEditMode ? 'edit' : 'view'">
                {{ isEditMode ? '編輯模式' : '檢視模式' }}
            </span>
        </div>

        <div class="yearly-budget-container">
            <div class="yearly-header">
                <div class="yearly-title">年度預算</div>
                <button v-if="isEditMode" class="add-year-btn" @click="emit('add-budget')">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    新增年度
                </button>
            </div>

            <div v-if="!(venue?.yearlyBudgets?.length > 0)" class="no-data">
                <div class="no-data-icon">📊</div>
                <div>暫無年度預算資料</div>
                <div style="font-size: 14px; margin-top: 5px;">
                    {{ isEditMode ? '點擊「新增年度」開始新增資料' : '目前沒有預算資料' }}
                </div>
            </div>
            <div v-else class="table-container">
                <table class="simple-table">
                    <thead>
                        <tr>
                            <th>年度</th>
                            <th>案號</th>
                            <th>預算總額</th>
                            <th>契約金額</th>
                            <th class="text-center">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(group, idx) in groupedBudgets" :key="group.uniqueKey">
                            <td>
                                {{ group.year }}
                            </td>

                            <td>{{ group.caseNo }}</td>

                            <td>
                                {{ formatNumber(calculateTotalBudget(getContractList(group.budgetList, '1'))) }}
                            </td>

                            <td>
                                <div v-for="(item, index) in getContractList(group.budgetList, '2')"
                                    :key="item.originalIndex" class="flex flex-col">
                                    {{ item.remark + ": " + item.totalAmount }}
                                </div>
                            </td>

                            <td class="text-center">
                                <div class="action-buttons">
                                    <template v-if="isEditMode">
                                        <button class="btn-small btn-edit"
                                            @click="emit('edit-budget', group.budgetList)">編輯</button>

                                        <button class="btn-small btn-delete"
                                            @click="emit('delete-budget', group.budgetList)">刪除</button>

                                        <button class="btn-small btn-notify"
                                            @click="handlnotify(group.budgetList)">通知對象</button>
                                    </template>
                                    <template v-else>
                                        <button class="btn-small btn-notify"
                                            @click="handlnotify(group.budgetList)">通知對象</button>
                                    </template>
                                </div>
                            </td>
                        </tr>

                        <tr v-if="groupedBudgets.length === 0">
                            <td colspan="5" class="text-center" style="padding: 20px; color: #666;">
                                目前沒有預算資料
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="actions">
            <button class="btn-back" @click="emit('back')">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                返回
            </button>
        </div>
    </div>
</template>
<script setup>
import { computed, ref } from 'vue';

// 1. 定義接收的資料
const props = defineProps({
    // orgCode: {
    //     type: String,
    //     required: true
    // },
    venue: {
        type: Object,
        default: () => ([{}])
    },
    isEditMode: {
        type: Boolean,
        default: false
    }
});

// 2. 定義發送的事件
const emit = defineEmits([
    'back',           // 返回列表
    'add-budget',     // 新增年度
    'edit-budget',    // 編輯某一筆 (index)
    'delete-budget',  // 刪除某一筆 (index)
    'notify'          // 通知對象
]);

// --- 3. 搬移過來的顯示邏輯 (計算金額與格式化) ---

// (建議) 這裡的 budgetCategories 如果很大，建議抽成一個 config.js 檔案 import 進來
const budgetCategories = ref([]);

const formatNumber = (num) => num?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "0";

const calculateTotalBudget = (budget) => {
    // if (!props.venue) return 0;
    // const cats = budgetCategories[props.venue.type]?.預算;
    // if (!cats) return 0;

    let total = 0;
    // 安全地取得欄位並加總
    budget.forEach(item => {
        total += Number(item.totalAmount || 0);
    });
    return total;
};



const groupedBudgets = computed(() => {
    const rawData = props.venue?.yearlyBudgets || [];

    // 1. 使用 reduce 進行分組
    const groups = rawData.reduce((acc, item, index) => {
        // 確保有值，沒有的話給預設值
        const year = item.year || '未知年份';
        const caseNo = item.caseNo || '未分類';

        // --- 關鍵修改：建立唯一的組合 Key (年份 + 案號) ---
        const uniqueKey = `${year}_${caseNo}`;

        // 如果這個組合還沒建立過，先建立物件結構
        if (!acc[uniqueKey]) {
            acc[uniqueKey] = {
                uniqueKey: uniqueKey, // 方便除錯或作為 v-for key
                year: year,           // 將年份拉出來，方便顯示與排序
                caseNo: caseNo,       // 將案號拉出來，方便顯示
                budgetList: []
            };
        }

        // 將資料加入該群組，並記錄原始索引
        acc[uniqueKey].budgetList.push({
            ...item,
            originalIndex: index
        });

        return acc;
    }, {});

    // 2. 轉成陣列並排序
    return Object.values(groups).sort((a, b) => {
        // 第一順位：依照年份排序 (由大到小：2025 -> 2024)
        // 確保轉為數字比較，避免字串 '100' 排在 '20' 前面的問題
        const yearDiff = Number(b.year) - Number(a.year);

        // 如果年份不一樣，直接回傳年份比較結果
        if (yearDiff !== 0) return yearDiff;

        // 第二順位：如果年份相同，依照案號排序 (A -> Z)
        return String(a.caseNo).localeCompare(String(b.caseNo));
    });
});
const getContractList = (list, id) => {
    if (!list) return [];

    // 使用 filter 是最簡潔的寫法 (取代 forEach + push)
    return list.filter(item => item.categoryCode === id);
};
const handlnotify = (idx) => {
    console.log("list child", idx);
    // 將資料打包傳回父層
    emit('notify', idx);
};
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
    padding: 20px;
    color: var(--text-primary);
    line-height: 1.6;
}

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

/* 搜尋區域 */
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
    /* border: 1px solid var(--border-color); */
    border-radius: 4px;
    width: 100%;
    font-size: 16px;
    transition: border-color 0.3s, box-shadow 0.3s;
    background: white;
}

.search-select:focus {
    outline: none;
    /* border-color: var(--primary-color); */
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
}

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

.btn-secondary {
    background: white;
    color: var(--primary-color);
    border: 1px solid var(--primary-color);
}

.btn-secondary:hover {
    background: var(--primary-light);
}

.btn-danger {
    background: var(--error-color);
    color: white;
}

.btn-danger:hover {
    background: #d32f2f;
    transform: translateY(-1px);
    box-shadow: var(--hover-shadow);
}

.btn-success {
    background: var(--success-color);
    color: white;
}

.btn-success:hover {
    background: #388e3c;
    transform: translateY(-1px);
    box-shadow: var(--hover-shadow);
}

/* 優化後的按鈕樣式 - 更大更易點擊 */
.btn-small {
    padding: 8px 14px;
    font-size: 14px;
    border-radius: 4px;
    border: none;
    cursor: pointer;
    transition: all 0.3s;
    font-weight: 600;
    min-width: 70px;
}

/* 類型篩選區域 */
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

/* 總表視圖 */
.table-container {
    margin-bottom: 20px;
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
    border-bottom: 1px solid var(--border-color);
}

th {
    /* background: #f8f9fa; */
    font-weight: 700;
    /* color: var(--text-primary); */
    position: sticky;
    top: 0;
    z-index: 10;
}


tr:hover {
    /* background: #f8f9fa; */
}

.type-badge {
    display: inline-block;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    text-align: center;
    min-width: 50px;
    border: 1px solid transparent;
}

.type-badge.bot {
    background: var(--primary-light);
    color: var(--primary-dark);
    border-color: #bbdefb;
}

.type-badge.rot {
    background: #f3e5f5;
    color: #7b1fa2;
    border-color: #ce93d8;
}

.type-badge.ot {
    background: #e8f5e8;
    color: #2e7d32;
    border-color: #a5d6a7;
}

.type-badge.otr {
    background: #fff3e0;
    color: #ef6c00;
    border-color: #ffcc80;
}

.type-badge.otpip {
    background: #fce4ec;
    color: #c2185b;
    border-color: #f8bbd9;
}

.action-buttons {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
}

.btn-edit {
    background: var(--accent-color);
    color: white;
    justify-content: center;
}

.btn-edit:hover {
    background: #e68900;
}

.btn-delete {
    background: var(--error-color);
    color: white;
}

.btn-delete:hover {
    background: #d32f2f;
}

.btn-view {
    background: var(--secondary-color);
    color: white;
}

.btn-view:hover {
    background: #0d8aee;
}

.btn-notify {
    background: var(--success-color);
    color: white;
}

.btn-notify:hover {
    background: #388e3c;
}

/* 分頁 */
.pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    margin-top: 20px;
}

.pagination-info {
    font-size: 14px;
    color: var(--text-secondary);
    margin-right: 15px;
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
    transition: all 0.3s;
}

.page-btn.active {
    background: var(--primary-color);
    color: white;
    border-color: var(--primary-color);
}

.page-btn:hover:not(.active) {
    background: #f8f9fa;
}

.page-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

/* 明細視圖 */
.detail-view {
    display: none;
}

.detail-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 20px 2%;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--border-color);
}

.detail-title {
    font-size: 20px;
    color: var(--primary-color);
    font-weight: 700;
}

/* 模式標記樣式 */
.mode-badge {
    padding: 5px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
}

.mode-badge.edit {
    background: var(--accent-color);
    color: white;
}

.mode-badge.view {
    background: var(--secondary-color);
    color: white;
}

/* 年度預算樣式 */
.yearly-budget-container {
    margin-top: 20px;
    margin: 20px 1% 0;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
}

.yearly-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    flex-wrap: wrap;
    gap: 10px;
}

.yearly-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--primary-color);
}

.add-year-btn {
    padding: 8px 16px;
    background: var(--primary-color);
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
    transition: all 0.3s;
    display: inline-flex;
    align-items: center;
    gap: 5px;
}

.add-year-btn:hover {
    background: var(--primary-dark);
    transform: translateY(-1px);
    box-shadow: var(--hover-shadow);
}

.add-year-btn:disabled {
    background: #ccc;
    cursor: not-allowed;
}

.add-year-btn:disabled:hover {
    transform: none;
    box-shadow: none;
}

/* 簡化表格樣式 */
.simple-table {
    width: 100%;
    border-collapse: collapse;
}

.simple-table th,
.simple-table td {
    padding: 10px;
    text-align: left;
    /* border-bottom: 1px solid var(--border-color); */
    font-size: 14px;
}

.simple-table th {
    /* background: #f8f9fa; */
    font-weight: 700;
    /* color: var(--text-primary); */
}

.simple-table th.text-center {
    text-align: center;
}

.simple-table tr:hover {
    /* background: #f8f9fa; */
}

/* 返回按鈕容器 */
.actions {
    display: flex;
    justify-content: center;
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid var(--border-color);
}

.btn-back {
    padding: 12px 32px;
    background: var(--primary-color);
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    font-size: 16px;
    transition: all 0.3s;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-back:hover {
    background: var(--primary-dark);
    transform: translateY(-2px);
    box-shadow: var(--hover-shadow);
}

/* 模態視窗樣式 */
.modal {
    display: none;
    position: fixed;
    z-index: 1000;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    animation: fadeIn 0.3s;
}

.modal.show {
    display: flex;
    justify-content: center;
    align-items: center;
}

.modal-content {
    background-color: white;
    padding: 0;
    border-radius: 8px;
    width: 90%;
    max-width: 800px;
    max-height: 90vh;
    overflow: hidden;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    animation: slideIn 0.3s;
}

.modal-header {
    background: var(--primary-color);
    color: white;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-title {
    font-size: 18px;
    font-weight: 600;
}

.modal-close {
    background: none;
    border: none;
    color: white;
    font-size: 24px;
    cursor: pointer;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: background-color 0.3s;
}

.modal-close:hover {
    background-color: rgba(255, 255, 255, 0.2);
}

.modal-body {
    padding: 20px;
    max-height: calc(90vh - 140px);
    overflow-y: auto;
}

.modal-footer {
    padding: 20px;
    border-top: 1px solid var(--border-color);
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

/* 通知對象模態視窗 */
.notify-modal-content {
    background-color: white;
    padding: 0;
    border-radius: 8px;
    width: 90%;
    max-width: 600px;
    max-height: 80vh;
    overflow: hidden;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    animation: slideIn 0.3s;
}

.notify-form {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
}

.notify-form input {
    flex: 1;
    padding: 10px 12px;
    border: 1px solid var(--border-color);
    border-radius: 4px;
    font-size: 14px;
}

.notify-form input:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
}

.notify-form input:disabled {
    background: #f5f5f5;
    cursor: not-allowed;
}

.notify-table-container {
    border: 1px solid var(--border-color);
    border-radius: 4px;
    overflow: hidden;
}

.notify-table {
    width: 100%;
    border-collapse: collapse;
}

.notify-table th,
.notify-table td {
    padding: 12px 15px;
    text-align: left;
    border-bottom: 1px solid var(--border-color);
}

.notify-table th {
    background: #f8f9fa;
    font-weight: 600;
    color: var(--text-primary);
}

.notify-table tr:hover {
    background: #f8f9fa;
}

.notify-table tr:last-child td {
    border-bottom: none;
}

.btn-remove {
    background: var(--error-color);
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    transition: all 0.3s;
}

.btn-remove:hover {
    background: #d32f2f;
}

/* 確認刪除模態視窗樣式 */
.confirm-modal {
    display: none;
    position: fixed;
    z-index: 2000;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    animation: fadeIn 0.3s;
}

.confirm-modal.show {
    display: flex;
    justify-content: center;
    align-items: center;
}

.confirm-content {
    background-color: white;
    padding: 0;
    border-radius: 8px;
    width: 90%;
    max-width: 400px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    animation: slideIn 0.3s;
}

.confirm-header {
    background: var(--error-color);
    color: white;
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 10px;
}

.confirm-icon {
    font-size: 24px;
}

.confirm-title {
    font-size: 18px;
    font-weight: 600;
}

.confirm-body {
    padding: 20px;
    text-align: center;
}

.confirm-message {
    font-size: 16px;
    color: var(--text-primary);
    margin-bottom: 10px;
}

.confirm-detail {
    font-size: 14px;
    color: var(--text-secondary);
}

.confirm-footer {
    padding: 20px;
    border-top: 1px solid var(--border-color);
    display: flex;
    justify-content: center;
    gap: 10px;
}

/* 表單樣式 */
.form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
    margin-bottom: 20px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.form-label {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
}

.form-input {
    padding: 10px 12px;
    border: 1px solid var(--border-color);
    border-radius: 4px;
    font-size: 14px;
    transition: border-color 0.3s, box-shadow 0.3s;
}

.form-input:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
}

.form-section {
    margin-bottom: 25px;
}

.form-section-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--primary-color);
    margin-bottom: 15px;
    padding-bottom: 8px;
    border-bottom: 2px solid var(--primary-light);
}

.form-subsection {
    margin-bottom: 15px;
    padding-left: 15px;
    border-left: 3px solid var(--primary-light);
}

.form-subsection-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 10px;
}

.form-note {
    font-size: 12px;
    color: var(--text-secondary);
    margin-top: 5px;
    font-style: italic;
}

/* 響應式設計 */
@media (max-width: 768px) {
    .search-row {
        flex-direction: column;
        align-items: stretch;
    }

    .search-field {
        min-width: auto;
    }

    .table-container {
        font-size: 14px;
    }

    .action-buttons {
        flex-direction: column;
        gap: 8px;
    }

    .pagination {
        flex-wrap: wrap;
    }

    .type-buttons {
        flex-wrap: wrap;
    }

    .yearly-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
    }

    .modal-content {
        width: 95%;
        margin: 10px;
    }

    .notify-modal-content {
        width: 95%;
        margin: 10px;
    }

    .confirm-content {
        width: 95%;
        margin: 10px;
    }

    .form-grid {
        grid-template-columns: 1fr;
    }

    .btn-small {
        padding: 6px 10px;
        font-size: 12px;
        min-width: 60px;
    }

    .notify-form {
        flex-direction: column;
    }
}

/* 加載動畫 */
@keyframes fadeIn {
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
}

@keyframes slideIn {
    from {
        transform: translateY(-50px);
        opacity: 0;
    }

    to {
        transform: translateY(0);
        opacity: 1;
    }
}

.fade-in {
    animation: fadeIn 0.3s ease-out;
}

/* 提示信息 */
.toast {
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: var(--primary-color);
    color: white;
    padding: 12px 20px;
    border-radius: 4px;
    box-shadow: var(--card-shadow);
    z-index: 3000;
    display: none;
    opacity: 0;
    transition: opacity 0.3s;
}

.toast.show {
    display: block;
    opacity: 1;
}

/* 無資料提示 */
.no-data {
    text-align: center;
    padding: 40px;
    color: var(--text-secondary);
    background: #f9f9f9;
    border-radius: 8px;
    border: 2px dashed var(--border-color);
}

.no-data-icon {
    font-size: 48px;
    margin-bottom: 10px;
    opacity: 0.5;
}
</style>