<template>
    <div class="modal" :class="{ show: isVisible }">
        <div class="modal-content">
            <div class="modal-header">
                <h2 class="modal-title">
                    {{ mode === 'add' ? '新增' : '編輯' }} {{ venueType }} 類型年度預算
                </h2>
                <button class="modal-close" @click="emit('close')">&times;</button>
            </div>

            <div class="modal-body">
                <div class="form-section">
                    <div class="form-section-title">基本資料</div>
                    <div class="form-grid">
                        <div class="form-group">
                            <label class="form-label">年度</label>
                            <input type="text" class="form-input" v-model="formData.year" placeholder="請輸入年度">
                        </div>
                        <div class="form-group">
                            <label class="form-label">案號</label>
                            <input type="text" class="form-input" v-model="formData.caseNo" placeholder="請輸入案號">
                        </div>
                    </div>
                </div>

                <div v-if="isVisible" class="form-section">
                    <div class="form-section-title">預算資料</div>
                    <div class="form-subsection">
                        <!-- <div class="form-subsection-title">中央補助</div> -->
                        <div class="form-grid">
                            <div v-for="(field, index) in getContractList(formData, 1)" class="form-group">
                                <label class="form-label">{{ field.remark }}</label>
                                <input type="text" class="form-input" v-model="field.totalAmount"
                                    @input="onAmountInput($event, field)" :placeholder="`請輸入${field.remark}金額`">
                            </div>
                        </div>
                    </div>
                </div>
                <div v-if="isVisible" class="form-section">
                    <div class="form-section-title">契約資料</div>
                    <div v-if="venueType === 'BOT'" class="form-note">
                        BOT契約項目各自獨立，不進行加總
                    </div>
                    <div class="form-subsection">
                        <!-- <div class="form-subsection-title">中央補助</div> -->
                        <div class="form-grid">
                            <div v-for="(field, index) in getContractList(formData, 2)" class="form-group">
                                <label class="form-label">{{ field.remark }}</label>
                                <input type="text" class="form-input" v-model="field.totalAmount"
                                    :placeholder="`請輸入${field.remark}金額`">
                            </div>
                        </div>
                    </div>
                </div>

                <div class="form-section">
                    <div class="form-section-title">備註</div>
                    <div class="form-group" style="width: 100%;">
                        <label class="form-label">備註</label>
                        <input type="text" class="form-input" v-model="formData.remark" placeholder="請輸入備註">
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn border-2 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white rounded"
                    @click="emit('close')">取消</button>
                <button v-if="mode === 'edit'" class="btn btn-delete" @click="handleDelete">刪除</button>
                <button class="btn btn-primary" @click="handleSave">儲存</button>
            </div>
        </div>
    </div>
</template>
<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';

// 1. 定義接收的參數
const props = defineProps({
    isVisible: {
        type: Boolean,
        default: false
    },
    mode: {
        type: String,
        default: 'add' // 'add' or 'edit'
    },
    venueType: {
        type: String,
        required: true
    },
    initialData: {
        type: Object,
        default: () => ({})
    }

});

// 2. 定義發出的事件
const emit = defineEmits(['close', 'save', 'delete', 'show-toast']);


// 4. 本地表單資料 (避免直接修改 props)
const formData = ref([]);


// 6. 監聽 Modal 開啟或資料變更，重置表單
watch(
    () => props.isVisible,
    (open) => {
        console.log('監聽！');
        if (!open) return;

        // 一定先給一個乾淨物件
        formData.value = {};

        if (
            props.initialData &&
            typeof props.initialData === 'object' &&
            Object.keys(props.initialData).length > 0
        ) {

            if (props.mode === 'add' && props.initialData[0] && props.isVisible) {
                // 取得第一筆資料當作結構範本
                formData.value = JSON.parse(JSON.stringify(props.initialData));

                console.log('add變更！正在清空數值...');
                const seenRemark = new Set();

                formData.value = formData.value.filter(item => {
                    if (seenRemark.has(item.remark)) {
                        return false; //重複的直接刪掉
                    }
                    seenRemark.add(item.remark);
                    return true;
                });

                // 修正：必須使用 .forEach 來跑迴圈
                formData.value.forEach(item => {
                    item.totalAmount = '';
                    item.year = '';
                    item.caseNo = '';
                    // 這裡保留了 item.categoryCode 等結構性欄位
                });

            }
            else {
                formData.value = JSON.parse(JSON.stringify(props.initialData));
                const first = props.initialData[0];
                if (first) {
                    formData.value.year = first.year ?? '';
                    formData.value.caseNo = first.caseNo ?? '';
                    formData.value.remark = first.remark_t ?? '';
                }
            }
            console.log('變更！');
        }
    },
    { immediate: true }
);
const getContractList = (list, id) => {
    if (!list) return [];


    // 使用 filter 是最簡潔的寫法 (取代 forEach + push)
    console.log('list.filter(item => item.categoryCode === id);', list.filter(item => item.categoryCode == id));
    return list.filter(item => item.categoryCode == id);
};


// 7. 操作處理
const handleSave = () => {
    // 簡單驗證
    if (!formData.value.year || !formData.value.caseNo) {
        // alert('請填寫年度和案號'); // 或使用 toast
        const msg = ref('請填寫年度和案號');
        emit('show-toast', msg.value);
        return;
    }
    formData.value.forEach(item => {
        item.year = formData.value.year;
        item.caseNo = formData.value.caseNo;
        // 這裡保留了 item.categoryCode 等結構性欄位
    });
    console.log("formData child", formData);
    // 將資料打包傳回父層
    emit('save', formData);
};

const handleDelete = () => {
    console.log("formData child", formData.value);
    formData.value.forEach(item => {
        item.year = formData.value.year;
        item.caseNo = formData.value.caseNo;
    });
    console.log("formData child", formData.value);
    emit('delete', formData.value);
};
const onAmountInput = (e, field) => {
    field.totalAmount = e.target.value.replace(/\s+/g, '');
};


</script>
<style scoped>
/* 將原本 CSS 中關於 modal, form 相關的樣式搬過來 */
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
    display: flex;
    /* 新增 */
    flex-direction: column;
    /* 新增：垂直排列 */
}

/* ... 記得補上其他 form-grid, form-input 等樣式 ... */
.modal-header {
    background: var(--primary-color, #1976d2);
    color: white;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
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
    /* max-height: calc(90vh - 140px); */
    overflow-y: auto;
    min-height: 0;
}

.modal-footer {
    padding: 20px;
    border-top: 1px solid #e0e0e0;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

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
    color: #333;
}

.form-input {
    padding: 10px 12px;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    font-size: 14px;
}

.form-section {
    margin-bottom: 25px;
}

.form-section-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--primary-color, #1976d2);
    margin-bottom: 15px;
    padding-bottom: 8px;
    border-bottom: 2px solid #e3f2fd;
}

.form-subsection {
    margin-bottom: 15px;
    padding-left: 15px;
    border-left: 3px solid #e3f2fd;
}

.form-subsection-title {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 10px;
}

.form-note {
    font-size: 12px;
    color: #666;
    margin-top: 5px;
    font-style: italic;
}

.btn {
    padding: 10px 16px;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.btn-delete {
    background: var(--error-color);
    border: none;
    color: white;
}

.btn-delete:hover {
    background: #d32f2f;
    border: none;
}

.btn-primary {
    background: var(--primary-color);
    border: none;
    color: white;
}

.btn-primary:hover {
    background: var(--primary-dark);
    border: none;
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