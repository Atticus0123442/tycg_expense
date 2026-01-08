<template>
    <div class="w-full px-4 md:px-6 lg:px-8 " style="background: #f2f2f2;">
        <div class="header">
            <div>
                <h1>場域預算管理</h1>
                <p>{{ isEditMode ? '編輯模式' : '檢視模式' }} - {{ currentVenue.orgName }}</p>
            </div>
        </div>

        <VenueDetail v-if="currentVenue" :venue="currentVenue" :is-edit-mode="isEditMode"
            @add-budget="openBudgetModal('add', index)" @edit-budget="(index) => openBudgetModal('edit', index)"
            @delete-budget="(index) => openConfirmModal(index)" @notify="(index) => openNotifyModal(index)"
            @back="goBack" />
    </div>

    <BudgetFormModal :is-visible="showBudgetModal" :mode="modalMode" :venue-type="currentVenue?.typeName || ''"
        :initial-data="currentEditData" @close="showBudgetModal = false" @save="handleSaveBudget"
        @delete="(index) => openConfirmModal(index)" @show-toast="(index) => showToast(index)" />

    <NotifyModal :is-visible="showNotifyModal" :is-edit-mode="isEditMode" :list="notifyList"
        @close="showNotifyModal = false" @add="(item) => handleAddNotify(item)"
        @remove="(index) => handleRemoveNotify(index)" @show-toast="(index) => showToast(index)" />

    <ConfirmModal :is-visible="showConfirm" :detail="confirmTarget" @close="showConfirm = false"
        @confirm="executeDelete" />


    <!-- <div class="toast" :class="[{ show: toast.show }, showToastTransition(toast.show)]">
        {{ toast.message }}
    </div> -->
    <BudgeShowToast :is-visible="showtoast" :message="message" @close="showtoast = false" />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// 引入子元件 (請確認路徑正確)
import VenueDetail from '../../../components/場域預算管理子元件/BudgetManagementCreateEdit.vue';
import BudgetFormModal from '../../../components/場域預算管理子元件/BudgetManagementForm.vue';
import NotifyModal from '../../../components/場域預算管理子元件/BudgetManagementNotifyModal.vue';
import ConfirmModal from '../../../components/場域預算管理子元件/BudgetManagementFormConfirmModal.vue';
import BudgeShowToast from '../../../components/場域預算管理子元件/BudgeShowToast.vue';

// 路由工具
const route = useRoute();
const router = useRouter();
const currentEditIndex = ref(-1);

// 1. 取得網址參數 (例如：桃園北區) 和 模式 (edit/view)
const isEditMode = computed(() => history.state.isEditMode === 'edit');
const currentView = computed(() => history.state.currentView);
const name = ref("");
const message = ref("");
const showtoast = ref(false);

const currentVenue = ref({ yearlyBudgets: [] });

const showToast = (messages) => {
    console.log(messages);
    toast.value.message = messages;
    toast.value.show = true;
    message.value = messages;
    showtoast.value = true;
    setTimeout(() => {
        toast.value.show = false;
    }, 3000);
};

const notyfys = ref([]);


// 返回上一頁
const goBack = () => router.push({ path: '/expense/BudgetManagement' }); // 假設列表頁路由叫 BudgetList

// --- 以下是 Modal 與 Toast 的邏輯 (從原本檔案搬過來的) ---
const showBudgetModal = ref(false);
const modalMode = ref('add');
const currentEditData = ref({});
const showNotifyModal = ref(false);
const notifyList = ref({
    notyfys: [],  // 用來存 API 下拉選單
    datalist: []  // 用來存目前選中的預算資料
});
const showConfirm = ref(false);
const confirmTarget = ref({});
const toast = ref({ show: false, message: '' });

const openNotifyModal = async (index) => {
    await loadNotifys(index[0].ID);
    // console.log('~index[0].ID', index[0].ID);
    showNotifyModal.value = true;
    notifyList.value.notyfys = [];
    notifyList.value.datalist = [];
    // 把 API 抓到的通知人名單塞進去
    if (notyfys.value && notyfys.value.length > 0) {
        notifyList.value.notyfys.push(...notyfys.value);
    }

    // 把子元件傳來的預算資料塞進去
    // 注意：dataFromChild 是普通陣列，直接用，不要加 .value
    if (index) {
        // 如果傳進來的是陣列就展開，如果是物件就包成陣列 (視你的資料格式而定)
        const dataArray = Array.isArray(index) ? index : [index];
        notifyList.value.datalist.push(...dataArray);
    }

    console.log('notifyList 更新完成:', notifyList.value);
};

const openBudgetModal = (mode, index = JSON.parse(JSON.stringify(currentVenue.value.yearlyBudgets))) => {
    modalMode.value = mode;
    if (currentVenue.value) {
        // 複製一份資料給子元件
        currentEditIndex.value = index;
        currentEditData.value = index;
        console.log("openBudgetModal--------------------------------------------");
        showBudgetModal.value = true;
    } else {
        currentEditData.value = {};
    }
    // showBudgetModal.value = true;
    console.log("openBudgetModal", currentEditData.value);
};

// 儲存預算 (接收子元件傳來的 formData)
const handleSaveBudget = async (formData) => {
    if (!currentVenue.value) return;

    try {
        if (modalMode.value === 'add') {
            console.log('formData.value:  ', formData.value);

            // 使用 Promise.all 等待所有新增請求完成
            await Promise.all(formData.value.map(item => budgetCategoriesadder(item)));

            await budgetCategoriesloader();
            await showToast('新增成功！');

        } else {
            console.log('formData.value:  ', formData.value);

            // 使用 Promise.all 等待所有更新請求完成
            await Promise.all(formData.value.map(item => budgetCategoriesupder(item)));

            await budgetCategoriesloader();
            await showToast('更新成功！');
        }

        showBudgetModal.value = false;

    } catch (error) {
        console.error("儲存失敗", error);
        // 建議這裡加個錯誤提示
        await showToast('儲存失敗，請稍後再試', 'error');
    }
};

// 從編輯 Modal 觸發刪除
const handleDeleteRequestFromModal = (caseNo) => {
    if (caseNo) {
        console.log('caseNo:  ', caseNo);
        budgetCategoriesdeler(caseNo);
        budgetCategoriesloader();
        showToast('刪除成功！');
        showBudgetModal.value = false;
        // goBack();

        // 如果編輯視窗是開著的 (從編輯視窗按刪除)，也要關掉它
        if (showBudgetModal.value) {
            showBudgetModal.value = false;
        }
    }
};


const openConfirmModal = (index) => {
    if (!confirmTarget.value) return;
    showConfirm.value = true;

    confirmTarget.value = index;
    console.log("confirmTarget", confirmTarget.value);
};

// 1. 在函式宣告加上 async
const executeDelete = async (formData) => {
    if (formData) {
        console.log('formData:  ', formData);

        try {
            // 2. 使用 map 建立一個包含所有 Promise 的陣列
            const deletePromises = formData.map(item => budgetCategoriesdeler(item.ID));

            // 3. 使用 await Promise.all 等待所有刪除請求完成
            await Promise.all(deletePromises);

            // --- 程式執行到這裡，代表所有 API 都已經跑完並成功了 ---

            showToast('刪除成功！');

            showConfirm.value = false;

            if (showBudgetModal.value) {
                showBudgetModal.value = false;
            }

            // 4. 這時候再去重新讀取列表，資料才會是正確的
            budgetCategoriesloader();

        } catch (error) {
            console.error('刪除失敗', error);
            showToast('刪除過程中發生錯誤');
        }
    }
};

// --- Modal 邏輯 3: 通知對象 ---


const handleAddNotify = async (newItem) => {
    // notifyList.value.push(newItem);
    console.log('newItem', newItem);
    await NotifysPut(newItem);
    // NotifysPut(newItem.budgetdetailsId);
    showToast('已加入通知對象');
    await loadNotifys(newItem.budgetdetailsId);
    notifyList.value.notyfys = [...notyfys.value];

};

const handleRemoveNotify = async (id) => {
    await NotifysDelete(id);
    showToast('已刪除通知對象');
    notifyList.value.notyfys = notifyList.value.notyfys.filter(item => item.id !== id);

};

//API
async function budgetCategoriesloader() {
    try {
        const res = await fetch(`/tycg/api/budgetmanagement/list`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 'orgCode': currentVenue.value.orgCode }),
        });
        const json = await res.json()
        currentVenue.value.yearlyBudgets = json.dataList;
        console.log('細項載入成功', currentVenue.value);
    } catch (err) {
        console.error('細項載入錯誤：', err);
    }
}
async function budgetCategoriesadder(APIdata) {
    console.log('APIdata:  ', APIdata);
    try {
        const res = await fetch(`/tycg/api/budgetmanagement/list`, {
            method: 'PUT',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(APIdata),
        });
        console.log('新年度新增成功', json.dataList);
    } catch (err) {
        console.error('新年度新增錯誤：', err);
    }
}
async function budgetCategoriesdeler(APIdata) {
    console.log('APIdata:  ', APIdata);
    try {
        const res = await fetch(`/tycg/api/budgetmanagement/list/delete`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 'ID': APIdata }),
        });
        console.log('預算刪除成功');
    } catch (err) {
        console.error('預算刪除錯誤：', err);
    }
}

async function budgetCategoriesupder(APIdata) {
    console.log('APIdata:  ', APIdata);
    try {
        const res = await fetch(`/tycg/api/budgetmanagement/list/update`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(APIdata),
        });
        console.log('新年度新增成功', json.dataList);
    } catch (err) {
        console.error('新年度新增錯誤：', err);
    }
}

//API 通知對象
// async function loadNotifys() {
//     try {
//         const res = await fetch(`/tycg/api/budgetmanagement/Notify`)
//         if (!res.ok) throw new Error('伺服器錯誤')
//         const json = await res.json()
//         notyfys.value = json.dataList
//         console.log(notyfys.value)
//     } catch (err) {
//         console.error('讀取notyfys失敗：', err)
//         notyfys.value = []
//     }
// }

//API 通知對象
async function loadNotifys(APIdata) {
    console.log('APIdata:  ', APIdata);
    try {
        const res = await fetch(`/tycg/api/budgetmanagement/Notify`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 'budgetdetailsId': APIdata }),
        });
        const json = await res.json()
        notyfys.value = json.dataList
        console.log(notyfys.value)
        console.log('通知對象查詢成功', json.dataList);
    } catch (err) {
        console.error('通知對象查詢錯誤：', err);
    }
}

async function NotifysPut(APIdata) {
    console.log('APIdata:  ', APIdata);
    try {
        const res = await fetch(`/tycg/api/budgetmanagement/Notify`, {
            method: 'PUT',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(APIdata),
        });
    } catch (err) {
        console.error('通知對象新增錯誤：', err);
    }
}

async function NotifysDelete(APIdata) {
    console.log('NotifysDelete APIdata:  ', APIdata);
    try {
        const res = await fetch(`/tycg/api/budgetmanagement/Notify/delete`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 'id': APIdata }),
        });
    } catch (err) {
        console.error('通知對象新增錯誤：', err);
    }
}

onMounted(() => {
    // 模擬：根據網址上的 venueName 去抓資料
    currentVenue.value = JSON.parse(history.state.currentVenue);
    budgetCategoriesloader();
    // loadNotifys();
    console.log(isEditMode.value); // false（即使你按了編輯）
    console.log(currentView.value);      // 'detail'（但不是 reactive）
    console.log(currentVenue.value);     // 正常（JSON.parse 沒問題）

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
    background: #f8f9fa;
    font-weight: 700;
    color: var(--text-primary);
    position: sticky;
    top: 0;
    z-index: 10;
}

tr:hover {
    background: #f8f9fa;
}

.type-badge {
    display: inline-block;
    padding: 6px 12px;
    border-radius: 6px;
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
    background: var(--accent-color);
    color: white;
    @apply hover:shadow-[inset_0_0_0_999px_rgba(var(--hover-shadow))];
}

.btn-view {
    background: var(--secondary-color);
    color: white;
    @apply hover:shadow-[inset_0_0_0_999px_rgba(var(--hover-shadow))];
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