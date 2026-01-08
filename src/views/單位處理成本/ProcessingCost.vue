<template>
    <div class="w-full min-h-screen bg-[var(--background-color)] px-10 py-10  card">

        <!-- 場域累積支出分析 -->
        <div class="min-card ">
            <!-- 頁面標題 -->
            <h2 class="text-xl font-bold text-[var(--text-primary)] mt-5">
                場域單位處理成本分析
            </h2>
            <div class="control-container">
                <label class="control-label">類型</label>
                <div class="select-wrapper ml-4">
                    <select v-model="selectedPlant" class="custom-select">
                        <option v-for="(item, index) in projectList" :key="item.id">
                            {{ item.typeName }}
                        </option>
                    </select>
                    <span class="arrow-icon"></span>
                </div>
            </div>
            <!-- 外層容器：繼承全域 CSS 變數 -->
            <div class=" chart-card-container">
                <!-- 1. 標題與切換區 -->
                <div class="chart-header">
                    <div class="title-section">
                        <span class="icon-box">
                            <img src="/IconImg/水質流量氣體偵測.svg" width="25" height="25" alt="icon" />
                        </span>
                        <h3 class="chart-title">{{ selectedPlant }}</h3>
                    </div>
                    <!-- 視圖切換按鈕 -->
                    <div class="toggle-group">
                        <button class="toggle-btn" :class="{ active: currentView === 'cumulative' }"
                            @click="changeView('cumulative')">
                            累積趨勢
                        </button>
                        <span class="divider">|</span>
                        <button class="toggle-btn" :class="{ active: currentView === 'annual' }"
                            @click="changeView('annual')">
                            年度比較
                        </button>

                    </div>

                </div>

                <!-- 比較分析詳細數據 -->
                <div class="card-list-outer flex  flex-col">
                    <div class="card-list-container pb-10">
                        <div v-for="(item, index) in projectsList" :key="item.orgCode" class="card-item">

                            <ExpenditureExecutionForm :orgName="item.orgName" :orgCode="item.orgCode"
                                :YearData="yearData" :monthExpenditure="tableData" :currentView="currentView"
                                :color="index" />
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
// 引入我們之前寫好的子元件
import ExpenditureExecutionForm from '../../components/單位處理成本子元件/ProcessingCostChartDtail.vue';
const projectList = ref([]);
const projectsList = ref([]);
const Typename = history.state.Typename;
const orgCode = ref('');
const orgName = ref('');
// const year = String(new Date().getFullYear());// 取得當前年份
const year = '2025';// 取得當前年份
// 1. 改用 ref 來儲存計算後的總表資料，而不是 computed

const selectedPlant = ref('');
const summaryList = ref([]);
const tableData = ref([]);
const yearData = ref([]);

/**
 * 模擬 API 回傳的專案列表數據
 * 包含：標題、案件數(badge)、年度預算、累積支出
 */
async function ExpenditureExecutionListLoaderbytypename() {

    try {
        const res = await fetch(`/tycg/api/expenditureExecution/listbytypename`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(
                {
                    Year: year,
                    TypeName: selectedPlant.value
                }
            )
        });
        const json = await res.json()
        projectsList.value = json.dataList
        console.log('細項查詢成功', json.dataList);
    } catch (err) {
        console.error('細項查詢錯誤：', err);
    }
}

async function ExpenditureExecutionListLoader() {
    try {
        const res = await fetch(`/tycg/api/expenditureExecution/list`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({ Year: year })
        });
        const json = await res.json()
        projectList.value = json.dataList
        selectedPlant.value = projectList.value[0].typeName;
        console.log('年度預算、累積支出查詢成功', json.dataList);
    } catch (err) {
        console.error('年度預算、累積支出查詢錯誤：', err);
    }
}

async function ExpenditureExecutionEXPbymonLoader() {
    const selected = projectList.value.find(
        item => item.typeName === selectedPlant.value
    );


    // 如果沒選到專案，直接回傳 0 或 null，避免後面報錯
    if (!selected) return 0;
    try {
        const res = await fetch(`/tycg/api/expenditureExecution/listdtail/expbymon`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(
                {
                    Year: year,
                    typeCode: selected.typeCode
                }
            )
        });
        const json = await res.json()
        tableData.value = json.dataList
        console.log('成本支出查詢成功', json.dataList);
    } catch (err) {
        console.error('成本支出查詢錯誤：', err);
    }
}

async function ExpenditureExecutionEXPbyyearLoader() {
    const selected = projectList.value.find(
        item => item.typeName === selectedPlant.value
    );



    // 如果沒選到專案，直接回傳 0 或 null，避免後面報錯
    if (!selected) return 0;
    try {
        const res = await fetch(`/tycg/api/expenditureExecution/listdtail/expbyyear`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(
                {
                    Year: year,
                    typeCode: selected.typeCode
                }
            )
        });
        const json = await res.json()
        yearData.value = json.dataList
        console.log('年度成本支出查詢成功', json.dataList);
    } catch (err) {
        console.error('年度成本支出查詢錯誤：', err);
    }
}



const currentView = ref('cumulative'); // 'cumulative' | 'annual'
const changeView = (viewName) => {
    currentView.value = viewName;
};

onMounted(async () => {
    await ExpenditureExecutionListLoader();
    await ExpenditureExecutionEXPbymonLoader();
    await ExpenditureExecutionListLoaderbytypename();
    await ExpenditureExecutionEXPbyyearLoader();

});
watch(selectedPlant, async (newVal, oldVal) => {
    if (newVal !== oldVal) {
        await ExpenditureExecutionEXPbymonLoader();
        await ExpenditureExecutionListLoaderbytypename();
        await ExpenditureExecutionEXPbyyearLoader();
        console.log('表單資料', summaryList.value);
    }
});
</script>

<style scoped>
.title {
    text-align: left;
    font: normal normal bold 20px/27px Microsoft JhengHei;
    letter-spacing: 0.68px;
    color: #000000;
}

.card {
    border-radius: 16px;
    /* box-shadow: var(--shadow-md); */
    /* 使用您的 shadow-md */
    /* padding: 24px; */
    /* 限制卡片最大寬度，也可設為 100% */
    font-family: 'Microsoft JhengHei', sans-serif;
    /* border: 1px solid var(--border-color); */
    transition: var(--transition);
    max-width: 5000rem;
    max-height: 5000rem;
    background: #E4E4E4 0% 0% no-repeat padding-box;
    width: 100%;
}

.min-card {
    border-radius: 15px;
    box-shadow: var(--shadow-md);
    /* 使用您的 shadow-md */
    padding: 0 2.5%;
    /* 限制卡片最大寬度，也可設為 100% */
    font-family: 'Microsoft JhengHei', sans-serif;
    border: 1px solid var(--border-color);
    transition: var(--transition);
    max-width: 5000rem;
    background: #F2F2F2 0% 0% no-repeat padding-box;
}

.min-card:hover {
    box-shadow: var(--shadow-lg);
}

.form-card {
    box-shadow: var(--shadow-md);
    /* 使用您的 shadow-md */

}

.form-card:hover {
    box-shadow: var(--shadow-lg);
}

/* 外層容器：用來置中整個卡片區域 */
.card-list-outer {
    width: 100%;
    display: flex;
    justify-content: center;
    max-width: 5000rem;
    /* 👈 讓內層容器置中 */
}

/* 容器設定：使用 Grid 兩欄排版 */
.card-list-container {
    display: grid;
    /* 核心：建立兩欄，每欄等寬 */
    grid-template-columns: repeat(2, 1fr);
    /* 卡片間距 */
    gap: 28px;

    width: 100%;
    /* 限制最大寬度，確保在大螢幕上不會太散 */
    max-width: 1600px;
    /* 讓容器本身在父層置中 */
    margin: 0 auto;
}

/* 卡片項目預設樣式 */
.card-item {
    width: 100%;
    box-sizing: border-box;
    /* 一般情況下，不用特別設定，它會自動填入 Grid 格子 */
    min-width: 0;
    /* 允許 Grid Item 縮小到比內容還小，這樣才能觸發 resize */
    overflow: hidden;
    /* 確保內容不會溢出，避免干擾排版 */
}

/* ✨ 關鍵魔法：當只有一個資料時 ✨ */
.card-item:only-child {
    /* 1 / -1 代表從第一條線跨到最後一條線 
       效果：強制佔滿整列 (也就是兩個卡片的寬度 + 間距)
       因為佔滿了，視覺上自然就是置中的
    */
    grid-column: 1 / -1;
}



.chart-card-container {
    padding: 24px;
    margin: 20px 0;
    border: 1px solid var(--border-color, #e1f5fe);
    font-family: 'Microsoft JhengHei', sans-serif;
    color: var(--text-primary, #333);
    background: #F8F8F8 0% 0% no-repeat padding-box;
    box-shadow: 2px 2px 9px #00000029;
    border-radius: 15px;
    opacity: 1;
}

/* Header */
.chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    /* border-bottom: 1px solid var(--border-color, #f0f0f0); */
}

.title-section {
    display: flex;
    align-items: center;
    gap: 12px;
}

.chart-title {
    text-align: left;
    font: normal normal bold 20px/27px Microsoft JhengHei;
    letter-spacing: 0.68px;
    color: #000000;
    opacity: 1;
}

/* 按鈕群組 */
.toggle-group {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    font-weight: 600;
}

.toggle-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px 0;
    transition: color 0.3s;
    text-align: left;
    font: normal normal bold 16px/21px Microsoft JhengHei;
    letter-spacing: 0.54px;
    color: #000000;
}

.toggle-btn:hover {
    color: var(--primary-color, #1976d2);
}

.toggle-btn.active {
    color: var(--text-primary, #333);
    border-bottom: 2px solid var(--text-primary, #333);
}

.divider {
    color: #ddd;
}

/* 副標題 */
.chart-subtitle {
    text-align: left;
    font: normal normal bold 18px/24px Microsoft JhengHei;
    letter-spacing: 0.61px;
    color: #000000;
    opacity: 1;
}

/* 圖表本體 */
.chart-body {
    width: 100%;
    height: 400px;
    /* 固定高度 */
    position: relative;
}

.echart-container {
    width: 100%;
    height: 100%;
}

/* 底部資訊欄共用樣式 */
.chart-footer-info {
    margin-top: 15px;
    padding: 12px 20px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 8px;
    border-radius: 5px;
    opacity: 1;
}

/* 綠色樣式 (累積趨勢用) */
.footer-green {
    background: #EDF7ED 0% 0% no-repeat padding-box;
    border: 1px solid #C9E7CA;
    text-align: left;
    font: normal normal normal 14px/19px Microsoft JhengHei;
    letter-spacing: 0.48px;
    color: #2E7D32;
    /* 深綠 */
}

/* 橘色樣式 (年度比較用) */
.footer-orange {
    /* 深橘 */
    background: #FFF9F2 0% 0% no-repeat padding-box;
    border: 1px solid #FFE7CE;
    border-radius: 5px;
    text-align: left;
    font: normal normal normal 14px/19px Microsoft JhengHei;
    letter-spacing: 0.48px;
    color: #F38837;
}

.highlight {
    font-weight: 700;
}

/* 類型徽章 ROT */
.type-badge.rot {
    padding: 2px 8px;
    font-size: 12px;
    font-weight: 600;
    background: #FFF2E1 0% 0% no-repeat padding-box;
    border: 1px solid #EFE0CC;
    border-radius: 13px;
    text-align: center;
    font: normal normal bold 14px/19px Microsoft JhengHei;
    letter-spacing: 0.48px;
    color: #F38837;
    opacity: 1;
}

.budget-card {
    padding: 24px;

    /* 2. 高度處理：移除 max-height，避免內容被切掉 */
    /* max-height: 441px; <-- 刪除這行 */
    min-height: 440px;
    /* <-- 改用 min-height，保證視覺一致性，但內容多時可延伸 */

    display: flex;
    /* 建議加上 flex column 確保佈局穩定 */
    flex-direction: column;

    font-family: 'Microsoft JhengHei', sans-serif;
    border: 1px solid var(--border-color);
    transition: var(--transition);
    box-sizing: border-box;
    /* 確保 padding 不會撐大寬度 */
    background: #FFFFFF 0% 0% no-repeat padding-box;
    box-shadow: 2px 2px 9px #00000029;
    border-radius: 15px;
}

.budget-card:hover {
    box-shadow: var(--shadow-lg);
}

.btn-back {
    padding: 13px 32px;
    background: #8D8D8D 0% 0% no-repeat padding-box;
    box-shadow: 0px 3px 6px #00000029;
    border-radius: 50px;
    letter-spacing: var(--unnamed-character-spacing-0-61);
    text-align: center;
    font: normal normal bold 18px/24px Microsoft JhengHei;
    letter-spacing: 0.61px;
    color: #FFFFFF;
    border: none;
    transition: all 0.3s ease-in-out;
    box-shadow: var(--shadow-md);

}

.btn-back:hover {
    box-shadow: var(--shadow-lg);
    background-color: #7a7a7a;
    transform: translateY(-3px);
    transform: scale(1.04);

}


/* 外層容器樣式 */
.control-container {
    display: flex;
    align-items: center;
    /* 模擬圖片中的淺灰底色 */
    /* padding: 10px 15px; */
    width: fit-content;
    font-family: "Microsoft JhengHei", sans-serif;
    /* 微軟正黑體 */
}

/* 標籤樣式 */
.control-label {
    /* margin-right: 12px; */
    white-space: nowrap;
    text-align: right;
    font: normal normal normal 15px/20px Microsoft JhengHei;
    letter-spacing: 0px;
    color: #000000;
}

/* 下拉選單外層 (為了自定義箭頭做準備) */
.select-wrapper {
    position: relative;
    display: inline-block;
}

/* 實際的 Select 元素樣式 */
.custom-select {
    appearance: none;
    /* 移除瀏覽器預設樣式 */
    -webkit-appearance: none;
    -moz-appearance: none;

    background-color: #fff;
    border: 1px solid #888;
    /* 深灰色邊框 */
    border-radius: 0;
    /* 直角 */
    padding: 6px 30px 6px 10px;
    /* 右邊 padding 留給箭頭 */
    width: 300px;
    /* 可根據需求調整寬度 */
    cursor: pointer;
    outline: none;
    text-align: left;
    font: normal normal normal 14px/19px Microsoft JhengHei;
    letter-spacing: 0.48px;
    color: #000000;
}

.custom-select:focus {
    border-color: #555;
}

/* 自定義箭頭 (使用 CSS 繪製 V 形) */
.arrow-icon {
    position: absolute;
    top: 50%;
    right: 10px;
    transform: translateY(-60%) rotate(45deg);
    width: 8px;
    height: 8px;
    border-right: 2px solid #666;
    border-bottom: 2px solid #666;
    pointer-events: none;
    /* 讓點擊穿透到 select */
}

/* 
  RWD 響應式斷點:手機尺寸
  目標:一排 1 個
*/
/* @media (max-width: 640px) {
    .card-item {
        flex: 0 0 100%;
        max-width: 100%;
    }
} */

/* ⚠️ 重要修正：
   原本的 @media (max-width: 1600px) 使用了 Flexbox，
   這會導致 Grid 失效，請將其移除或改寫如下：
   (這裡設定為：當螢幕小於 768px 時才變成單欄，平板以上維持兩欄)
*/
@media (max-width: 768px) {
    .card-list-container {
        grid-template-columns: 1fr;
        /* 手機版改為一欄 */
    }
}
</style>