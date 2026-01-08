<template>
    <div class="px-10 py-10">
        <div class="w-full min-h-screen bg-[var(--background-color)] card ">

            <!-- 頁面標題 -->
            <h2 class="text-xl font-bold text-[var(--text-primary)] mb-6 ">
                各類別累積執行率預估
            </h2>

            <!-- 卡片列表容器-->
            <div class="card-list-outer">
                <div class="card-list-container">

                    <!--子元件-->
                    <ExpenditureExecutionChart v-for="item in projectList" :key="item.id" :title="item.typeName"
                        :budget="item.BUDtotalAmount" :expenditure="item.EXP_totalAmount"
                        @toggleView="(index) => toggleView(index)" class="card-item" />
                </div>
            </div>
        </div>
    </div>

</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
// 引入我們之前寫好的子元件
import ExpenditureExecutionChart from '../../components/支出執行總覽子元件/ExpenditureExecutionChart.vue';

// const year = String(new Date().getFullYear());// 取得當前年份
const year = '2025';// 取得當前年份

const router = useRouter(); // 這是用來執行跳轉動作的

const projectList = ref([]);


/**
 * 模擬 API 回傳的專案列表數據
 * 包含：標題、案件數(badge)、年度預算、累積支出
 */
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
        console.log('年度預算、累積支出查詢成功', json.dataList);
    } catch (err) {
        console.error('年度預算、累積支出查詢錯誤：', err);
    }
}

const toggleView = (index) => {

    router.push({
        path: '/expense/ExpenditureExecutiondDtail', // 目標路徑
        state: {
            Typename: index.title,
            Expenditure: index.Expenditure,

        },
    });
};

onMounted(() => {
    ExpenditureExecutionListLoader();

});
</script>

<style scoped>
.card {
    border-radius: 16px;
    box-shadow: var(--shadow-md);
    /* 使用您的 shadow-md */
    padding: 24px;
    /* 限制卡片最大寬度，也可設為 100% */
    font-family: 'Microsoft JhengHei', sans-serif;
    border: 1px solid var(--border-color);
    transition: var(--transition);
    max-width: 5000rem;
    background: #F2F2F2 0% 0% no-repeat padding-box;
    box-sizing: border-box;

}

.card:hover {
    box-shadow: var(--shadow-lg);
}

/* 外層容器：用來置中整個卡片區域 */
.card-list-outer {
    width: 100%;
    display: flex;
    justify-content: center;
    /* 👈 讓內層容器置中 */
}

/* Flexbox 容器設定 
  這裡對應 Tailwind: flex flex-wrap gap-6
*/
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