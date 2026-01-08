<template>
    <div class="modal" :class="{ show: isVisible }">
        <div class="notify-modal-content">
            <div class="modal-header">
                <h2 class="modal-title">通知對象管理</h2>
                <button class="modal-close" @click="emit('close')">&times;</button>
            </div>

            <div class="modal-body">
                <div v-if="isEditMode" class="notify-form">
                    <input type="text" v-model="notifyForm.name" placeholder="對象名稱">
                    <input type="email" v-model="notifyForm.email" placeholder="Email">
                    <button
                        class="btn btn-success rounded-md cursor-pointer text-xs font-semibold transition-[var(--transition)] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(33,150,243,0.3)] text-center"
                        @click="handleAdd">加入</button>
                </div>

                <div v-if="list.notyfys.length === 0" class="no-data" style="padding: 20px;">
                    <div style="font-size: 30px;">📋</div>
                    <div style="font-size: 14px; margin-top: 5px;">
                        {{ isEditMode ? '請新增通知對象' : '目前沒有設定通知對象' }}
                    </div>
                </div>

                <div v-else class="notify-table-container">
                    <table class="notify-table">
                        <thead>
                            <tr>
                                <th>對象</th>
                                <th>Email</th>
                                <th class="text-center" style="width: 80px;">操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="item in list.notyfys" :key="item.id">
                                <td>{{ item.name }}</td>
                                <td>{{ item.email }}</td>
                                <td class="text-center">
                                    <button v-if="isEditMode" class="btn-remove"
                                        @click="handleRemove(item.id)">刪除</button>
                                    <span v-else>-</span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="modal-footer">
                <button
                    class="btn btn-secondary border-2 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white rounded px-4 py-2"
                    @click="emit('close')">關閉</button>
            </div>
        </div>
    </div>
    <div class="toast" :class="[{ show: toast.show }, showToastTransition(toast.show)]">
        {{ toast.message }}
    </div>
</template>



<script setup>
import { reactive, watch, ref } from 'vue';

// 1. 定義接收的參數
const props = defineProps({
    isVisible: {
        type: Boolean,
        default: false
    },
    isEditMode: {
        type: Boolean,
        default: false
    },
    list: {
        type: Object,
        required: true
    }
});

// 2. 定義發出的事件
const emit = defineEmits(['close', 'add', 'remove', 'show-toast']);
const toast = ref({ show: false, message: '' });

// 3. 本地表單狀態 (輸入框用)
const notifyForm = reactive({
    name: '',
    email: ''
});
const basicToast =
    'fixed bottom-[20px] right-[20px] bg-[var(--primary-color)] text-white py-4 px-6 rounded-lg shadow-[var(--shadow-lg)] flex items-center gap-3 transition-transform duration-300 ease-out z-[1001]';
const toastHide = 'translate-x-[400px]';
const toastShow = 'translate-x-0';
function showToastTransition(toast) {
    if (toast) return `${basicToast} ${toastShow}`;
    return `${basicToast} ${toastHide}`;
}
const showToast = (message) => {
    toast.value.message = message;
    toast.value.show = true;
    setTimeout(() => {
        toast.value.show = false;
    }, 3000);
};

// 4. 加入邏輯
const handleAdd = () => {
    if (!notifyForm.name || !notifyForm.email) {
        // alert('請填寫完整資訊'); // 或使用 toast
        const msg = ref('請填寫完整資訊');
        emit('show-toast', msg.value);
        return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(notifyForm.email)) {
        // showToast('請填寫正確的Email格式');
        const msg = ref('請填寫正確的Email格式');
        emit('show-toast', msg.value);
        return;
    }
    // 發送事件給父元件，包含新物件
    emit('add', {
        name: notifyForm.name,
        email: notifyForm.email,
        orgCode: props.list.datalist[0].orgCode,
        budgetdetailsId: props.list.datalist[0].ID
    });

    // 清空輸入框
    notifyForm.name = '';
    notifyForm.email = '';
};

// 5. 刪除邏輯
const handleRemove = (id) => {
    emit('remove', id);
};

</script>

<style scoped>
@import "tailwindcss";

/* 從原本的 CSS 提取相關樣式 */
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

/* 復用之前的 header/footer 樣式，或者在這裡重新定義 */
.modal-header {
    background: var(--primary-color, #1976d2);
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

.modal-body {
    padding: 20px;
    max-height: calc(80vh - 140px);
    overflow-y: auto;
}

.modal-footer {
    padding: 20px;
    border-top: 1px solid #e0e0e0;
    display: flex;
    justify-content: flex-end;
}

/* Notify 專屬樣式 */
.notify-form {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
}

.notify-form input {
    flex: 1;
    padding: 10px 12px;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    font-size: 14px;
}

.notify-table-container {
    border: 1px solid #e0e0e0;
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
    /* border-bottom: 1px solid #e0e0e0; */
}

.notify-table th {
    /* background: #f8f9fa; */
    font-weight: 600;
    /* color: #333; */
}

.btn-success {
    background: #4caf50;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 4px;
    cursor: pointer;
}

.btn-remove {
    /* background: #f44336; */
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    @apply bg-red-500 hover:bg-red-600 text-white font-semibold rounded
}

.btn {
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.no-data {
    text-align: center;
    color: #999;
    background: #f9f9f9;
    border: 2px dashed #e0e0e0;
    border-radius: 8px;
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
</style>