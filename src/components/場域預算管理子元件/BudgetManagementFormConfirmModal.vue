<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
// 1. 定義接收的參數
const props = defineProps({
    isVisible: {
        type: Boolean,
        default: false
    },
    title: {
        type: String,
        default: '確認刪除'
    },
    message: {
        type: String,
        default: '確定要刪除這筆資料嗎？'
    },
    // 接收詳細資訊物件 (例如 { year: '2025', caseNo: '...' })
    detail: {
        type: Object,
        default: () => null
    },
    confirmText: {
        type: String,
        default: '確認刪除'
    },
    cancelText: {
        type: String,
        default: '取消'
    },
});
watch(
    () => props.isVisible,
    (open) => {
        console.log('監聽！');
        if (!open) return;
        console.log('detail！', props.detail);
    },
    { immediate: true }
);

// 2. 定義發出的事件
const emit = defineEmits(['close', 'confirm']);

const handleConfirm = () => {
    emit('confirm', props.detail);
};
</script>

<template>
    <div class="confirm-modal" :class="{ show: isVisible }">
        <div class="confirm-content">
            <div class="confirm-header">
                <span class="confirm-icon">⚠️</span>
                <h3 class="confirm-title">{{ title }}</h3>
            </div>

            <div class="confirm-body">
                <p class="confirm-message">{{ message }}</p>

                <div v-if="props.detail[0]" class="detail-block">
                    <p v-if="props.detail[0].year || props.detail[0].caseNo" class="confirm-detail">
                        年度：{{ props.detail[0].year }}
                        <br />
                        案號：{{ props.detail[0].caseNo }}
                    </p>
                    <p v-else class="confirm-detail">
                        {{ props.detail[0].name ? `名稱：${props.detail[0].name}` : '' }}
                    </p>
                </div>

                <p class="warning-text">此操作無法復原</p>
            </div>

            <div class="confirm-footer">
                <button class="btn btn-secondary" @click="emit('close')">{{ cancelText }}</button>
                <button class="btn btn-danger" @click="handleConfirm">{{ confirmText }}</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* 移植原有的 CSS */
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
    background: var(--error-color, #f44336);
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
    margin: 0;
}

.confirm-body {
    padding: 20px;
    text-align: center;
}

.confirm-message {
    font-size: 16px;
    color: #333;
    margin-bottom: 10px;
    font-weight: 500;
}

.confirm-detail {
    font-size: 14px;
    color: #666;
    margin: 5px 0;
}

.warning-text {
    font-size: 12px;
    margin-top: 5px;
    color: #f44336;
    font-weight: bold;
}

.confirm-footer {
    padding: 20px;
    border-top: 1px solid #e0e0e0;
    display: flex;
    justify-content: center;
    gap: 10px;
}

/* 按鈕樣式 (如果父層沒有全域定義，這裡要補上) */
.btn {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
}

.btn-secondary {
    background: white;
    color: #333;
    border: 1px solid #ccc;
}

.btn-danger {
    background: #f44336;
    color: white;
}

.btn-danger:hover {
    background: #d32f2f;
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