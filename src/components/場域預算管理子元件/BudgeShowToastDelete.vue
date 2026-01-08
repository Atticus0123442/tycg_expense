<script setup>
import { watch } from 'vue';

// 1. 定義接收的參數
const props = defineProps({
    isVisible: {
        type: Boolean,
        default: false
    },
    title: {
        type: String,
        default: '系統提示' // 改個預設值，比較通用
    },
    message: {
        type: String,
        default: '這裡是一段提示文字'
    },
    // 接收詳細資訊物件 (保留原邏輯)
    detail: {
        type: Object,
        default: () => null
    },
    confirmText: {
        type: String,
        default: '確定'
    },
    // ★ 新增：控制是否顯示取消按鈕
    showCancel: {
        type: Boolean,
        default: true
    }
});

watch(
    () => props.isVisible,
    (open) => {
        if (!open) return;
        // 如果有傳 detail 才印出，避免純文字模式下看起來怪怪的
        if (props.detail) {
            console.log('detail！', props.detail);
        }
    },
    { immediate: true }
);

// 2. 定義發出的事件
const emit = defineEmits(['close']);

</script>

<template>
    <div class="confirm-modal" :class="{ show: isVisible }">
        <div class="confirm-content">
            <div class="confirm-header">
                <span class="confirm-icon">💡</span>
                <h3 class="confirm-title">{{ title }}</h3>
            </div>

            <div class="confirm-body">
                <p class="confirm-message" style="white-space: pre-line;">{{ props.message }}</p>

                <div v-if="props.detail && props.detail[0]" class="detail-block">
                    <p v-if="props.detail[0].year || props.detail[0].caseNo" class="confirm-detail">
                        年度：{{ props.detail[0].year }}
                        <br />
                        案號：{{ props.detail[0].caseNo }}
                    </p>
                    <p v-else class="confirm-detail">
                        {{ props.detail[0].name ? `名稱：${props.detail[0].name}` : '' }}
                    </p>
                </div>
            </div>

            <div class="confirm-footer">

                <button class="btn btn-danger" @click=" emit('close');">{{ confirmText }}</button>
                <button class="btn btn-danger" @click=" emit('cancle');">{{ confirmText }}</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* CSS 完全保持不變，直接沿用原本的樣式 */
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
    background: var(--primary-color, var(--primary-color));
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

.confirm-footer {
    padding: 20px;
    border-top: 1px solid #e0e0e0;
    display: flex;
    justify-content: center;
    gap: 10px;
}

/* 按鈕樣式 */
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
    background: var(--primary-color);
    color: white;
}

.btn-danger:hover {
    background: var(--primary-dark);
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