<template>
    <div class="w-full min-h-screen bg-[var(--background-color)]  card px-10  py-5">
        <!-- 頁面標題 -->
        <div class="flex items-center gap-2 mx-2 pb-5">
            <!-- 圖標 (使用簡單 SVG 或您的 Icon 元件) -->
            <div class="icon-wrapper mt-2">
                <img src="/IconImg/nameitem.svg" width="25" height="25" alt="icon" />
            </div>
            <h2 class="title">
                {{ Typename + '支出執行總覽' }}
            </h2>
        </div>
        <!-- 卡片內容 -->
        <div class="flex flex-col gap-10">


            <!-- 各廠執行率 -->
            <div class="min-card">
                <!-- 頁面標題 -->
                <h2 class="text-xl font-bold text-[var(--text-primary)]">
                    各場域累積執行率
                </h2>
                <!-- 卡片列表容器-->
                <div class="card-list-outer pb-10">
                    <div class="card-list-container">
                        <!--子元件-->
                        <ExpenditureExecutionChart v-for="(item, index) in projectList" :key="item.id"
                            :title="item.orgName" :budget="item.BUDtotalAmount" :expenditure="item.EXP_totalAmount"
                            :modelValue="'detail'" class="card-item" />
                    </div>
                </div>
            </div>


            <!-- 場域累積支出分析 -->
            <div class="min-card">
                <!-- 頁面標題 -->
                <h2 class="text-xl font-bold text-[var(--text-primary)]">
                    場域累積支出分析
                </h2>
                <div class="control-container">
                    <label class="control-label">選廠</label>
                    <div class="select-wrapper ml-4">
                        <select v-model="selectedPlant" class="custom-select">
                            <option v-for="(item, index) in projectList" :key="item.id">
                                {{ item.orgName }}
                            </option>
                        </select>
                        <span class="arrow-icon"></span>
                    </div>
                </div>
                <!-- 外層容器：繼承全域 CSS 變數 -->
                <div class="chart-card-container">
                    <!-- 1. 標題與切換區 -->
                    <div class="chart-header">
                        <div class="title-section">
                            <span class="icon-box">
                                <img src="/IconImg/水質流量氣體偵測.svg" width="25" height="25" alt="icon" />
                            </span>
                            <h3 class="chart-title">{{ selectedPlant + '水資中心' }}</h3>
                            <span class="type-badge rot">{{ Typename }}</span>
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
                    <!-- 3. ECharts 圖表繪製區 -->
                    <div class=" grid grid-cols-2 md:grid-cols-2 gap-10  pb-10">
                        <div v-for="(item, index) in listdtail.ExpList" :key="item.id">
                            <ExpenditureExecutionChartDtail :orgName="orgName" :remark="item.EbList"
                                :BudtotalAmount="item.totalAmount" :monthExpenditure="listdtail.BudTotal"
                                :YearData="listdtailthreeYear[index]" :currentView="currentView" :color="index" />
                        </div>
                    </div>
                </div>
            </div>


            <!-- 比較分析詳細數據 -->
            <div class=" min-card2 pb-10">
                <!--子元件-->
                <ExpenditureExecutionForm :tableData="summaryList" class="form-card " />

            </div>

            <div class="card-list-outer pb-10">
                <button class="btn-back" @click="router.push({ path: '/' })">
                    回上頁
                </button>
            </div>
        </div>




    </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
// 引入我們之前寫好的子元件
import ExpenditureExecutionChart from '../../../components/支出執行總覽子元件/ExpenditureExecutionChart.vue';
import ExpenditureExecutionChartDtail from '../../../components/支出執行總覽子元件/ExpenditureExecutionChartDtail.vue';
import ExpenditureExecutionForm from '../../../components/支出執行總覽子元件/ExpenditureExecutionForm.vue';
const projectList = ref([]);
const Typename = history.state.Typename;
const orgCode = ref('');
const orgName = ref('');
// const year = String(new Date().getFullYear());// 取得當前年份
const year = '2025';// 取得當前年份
// 1. 改用 ref 來儲存計算後的總表資料，而不是 computed
const summaryList = ref([]);

const route = useRoute();
const router = useRouter();
const selectedPlant = ref('');
const listdtail = ref({
    ExpList: [],
    BudTotal: []
});
const listdtailthreeYear = ref([]);
const tableData = ref([]);

async function calculateSummaryData() {
    if (!projectList.value || projectList.value.length === 0) return;

    const promises = projectList.value.map(async (item) => {
        const [thisYearVal, lastYearVal] = await Promise.all([
            ExpenditureExecutionListDtailLoaderExprare(year, item.orgCode),
            ExpenditureExecutionListDtailLoaderExprare(String(Number(year) - 1), item.orgCode)
        ]);

        let yeargap = 0;
        if (lastYearVal !== 0) {
            yeargap = ((thisYearVal - lastYearVal) / lastYearVal) * 100;
        }

        const exp = parseFloat(item.EXP_totalAmount) || 0;
        const bud = parseFloat(item.BUDtotalAmount) || 0;
        const workrate = bud !== 0 ? ((exp / bud) * 100) : 0;
        const ratio = Number((exp / Number(history.state.Expenditure))) * 100 || 0;

        return {
            name: item.orgName || '未命名專案',
            type: Typename,
            totalExpenditure: exp,
            avgExpenditure: Number((exp / 12).toFixed(2)),
            ratio: ratio.toFixed(2),
            yoy: (yeargap >= 0 ? '+' : '') + yeargap.toFixed(2) + '%',
            efficiency: workrate.toFixed(2) + '%',
        };
    });

    // ⭐ 核心在這
    const result = await Promise.all(promises);

    // 依 totalExpenditure 由大到小排序
    result.sort((a, b) => b.totalExpenditure - a.totalExpenditure);

    // 如果你需要排名
    result.forEach((item, index) => {
        item.rank = index + 1;
    });
    summaryList.value = result;
    return result;
}

/**
 * 模擬 API 回傳的專案列表數據
 * 包含：標題、案件數(badge)、年度預算、累積支出
 */
async function ExpenditureExecutionListLoader() {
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
                    TypeName: history.state.Typename
                }
            )
        });
        const json = await res.json()
        projectList.value = json.dataList
        selectedPlant.value = projectList.value[0]?.orgName || '';
        console.log('年度預算、累積支出查詢成功', json.dataList);
    } catch (err) {
        console.error('年度預算、累積支出查詢錯誤：', err);
    }
}
async function ExpenditureExecutionListDtailLoader() {
    const selected = projectList.value.find(
        item => item.orgName === selectedPlant.value
    );
    try {
        const res = await fetch(`/tycg/api/expenditureExecution/listdtail`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                Year: year,
                orgCode: selected?.orgCode || ''
            })
        });
        const json = await res.json();
        listdtail.value.ExpList = json.dataList[0].ExpList;
        listdtail.value.BudTotal = json.dataList[0].BudTotal;

        const monthExpenditure = listdtail.value.ExpList.reduce(
            (sum, item) => sum + parseFloat(item.totalAmount),
            0
        );

        // 放到最前面
        listdtail.value.ExpList.unshift({
            totalAmount: monthExpenditure,
            EbList: '年度預算'
        });
        orgName.value = selectedPlant.value;
        console.log('詳細->年度預算、累積支出查詢成功', listdtail.value);
    } catch (err) {
        console.error('詳細->年度預算、累積支出查詢錯誤：', err);
    }
}

async function ExpenditureExecutionListDtailLoaderthreeyear() {
    const selected = projectList.value.find(
        item => item.orgName === selectedPlant.value
    );
    if (!selected) return;

    try {
        const res = await fetch(`/tycg/api/expenditureExecution/listdtail/threeyear`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                Year: year,
                orgCode: selected.orgCode
            })
        });
        const json = await res.json();
        const dataList = json.dataList; // 原本三年的 array

        // 取得所有不同的 EbList
        const allEbList = new Set();
        dataList.forEach(yearData => {
            yearData.ExpList.forEach(exp => allEbList.add(exp.EbList));
        });

        // 建立整理後的資料
        const result = Array.from(allEbList).map(eb => {
            const ExpList = dataList.map(yearData => {
                const expItem = yearData.ExpList.find(e => e.EbList === eb);
                return {
                    EbList: `${yearData.year}年`,
                    totalAmount: expItem ? expItem.totalAmount.toString() : "0",
                    BudTotal: yearData.BudTotal || "0"
                };
            });
            return { EbList: eb, ExpList };
        });

        // 新增一個「年度預算」的 EbList
        const annualBudget = {
            EbList: "年度預算",
            ExpList: dataList.map(yearData => {
                const sum = yearData.ExpList.reduce((acc, cur) => acc + parseFloat(cur.totalAmount), 0);
                return {
                    EbList: `${yearData.year}年`,
                    totalAmount: sum.toString(),
                    BudTotal: yearData.BudTotal || "0"
                };
            })
        };

        // 放到整理好的資料最後
        result.unshift(annualBudget);

        listdtailthreeYear.value = result;

        console.log('三年整理後資料（含年度預算 EbList）', listdtailthreeYear.value);
    } catch (err) {
        console.error('三年資料整理錯誤：', err);
    }
}

async function ExpenditureExecutionListDtailLoaderExprare(years, orgCode) {
    const selected = projectList.value.find(
        item => item.orgName === selectedPlant.value
    );
    // 如果沒選到專案，直接回傳 0 或 null，避免後面報錯
    if (!selected) return 0;

    try {
        const res = await fetch(`/tycg/api/expenditureExecution/listdtail/exprare`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                Year: years,
                orgCode: orgCode
            })
        });
        const json = await res.json();

        // 2. 對應後端資料結構
        // 根據你上一段 Java 程式碼，回傳的是 rsp.dataobj (裡面有 totalAmount)
        // 而不是 json.dataList
        if (json.stat === 'ok' && json.dataobj) {
            const amount = Number(json.dataobj.totalAmount);

            // console.log('取得年度差異資料成功:', amount);

            // 3. 回傳數值 (修正 retern 拼字，並移到最後)
            return amount;
        } else {
            console.warn('年度差異資料回傳失敗或無資料', json);
            return 0;
        }
    } catch (err) {
        console.error('取得年度差異資料錯誤：', err);
    }
}


const currentView = ref('cumulative'); // 'cumulative' | 'annual'
const changeView = (viewName) => {
    currentView.value = viewName;
};

onMounted(async () => {
    await ExpenditureExecutionListLoader();
    await ExpenditureExecutionListDtailLoader();
    await ExpenditureExecutionListDtailLoaderthreeyear();

});
watch(selectedPlant, async (newVal, oldVal) => {
    if (newVal !== oldVal) {
        orgCode.value = projectList.value.find(
            item => item.orgName === selectedPlant.value
        );
        await ExpenditureExecutionListDtailLoader();
        await ExpenditureExecutionListDtailLoaderthreeyear();
        await calculateSummaryData();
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
    /* 限制卡片最大寬度，也可設為 100% */
    font-family: 'Microsoft JhengHei', sans-serif;
    border: 1px solid var(--border-color);
    transition: var(--transition);
    max-width: 5000rem;
    background: #E4E4E4 0% 0% no-repeat padding-box;
}

.min-card2 {
    max-width: 5000rem;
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
    /* justify-content: center; */


    /* 👈 讓內層容器置中 */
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
    margin: 0 auto;
    cursor: pointer;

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
  Flexbox 容器設定 
  這裡對應 Tailwind: flex flex-wrap gap-6
*/
.card-list-container {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    /* 卡片間距 */
    justify-content: flex-start;
    /* justify-content: center; */
    /* 👈 讓卡片靠左排列 */
    max-width: 2000rem;
    width: 100%;
    /* 👈 確保容器可以正常縮放 */
    padding-bottom: 2%;

}



.card-item:only-child {
    /* 1 / -1 代表從第一條線跨到最後一條線 
       效果：強制佔滿整列 (也就是兩個卡片的寬度 + 間距)
       因為佔滿了，視覺上自然就是置中的
    */
    margin: 0 auto;
}

.card-list-container {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    /* 固定 gap 為 20px */
    justify-content: flex-start;
    width: 100%;
}

/* ✅ 修正後的卡片寬度計算 (桌面版：一排 3 個)
  
  公式： (100% - (總間距)) / 個數
  總間距 = gap * (個數 - 1)
  所以一排3個的總間距 = 20px * 2 = 40px
*/
.card-item {
    /* 使用 33.33% 減去 gap 分配後的寬度，確保不會因為小數點誤差換行 */
    width: calc((100% - 40px) / 3);
    /* flex-grow: 0 (不放大)
       flex-shrink: 0 (不縮小)
       flex-basis: auto (基礎寬度交給 width 控制)
    */
    flex: 0 0 auto;
    box-sizing: border-box;
}

/* RWD: 平板/小螢幕 (例如 < 1200px)
  目標：一排 2 個 (如果螢幕變小，3個會太擠)
*/
@media (max-width: 1200px) {
    .card-item {
        /* 一排2個，只有1個 gap (20px) */
        width: calc((100% - 20px) / 2);
    }
}

/* RWD: 手機 (例如 < 768px)
  目標：一排 1 個
*/
@media (max-width: 768px) {
    .card-item {
        width: 100%;
    }
}
</style>