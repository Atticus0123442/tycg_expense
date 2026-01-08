<template>
    <div class="analysis-card">
        <h3 class="card-title">比較分析詳細數據</h3>

        <div class="table-responsive">
            <table class="analysis-table">
                <thead>
                    <tr>
                        <th>場域</th>
                        <th>類型</th>
                        <th>總支出</th>
                        <th>平均支出</th>
                        <th>佔比</th>
                        <th>排名</th>
                        <th>年增率</th>
                        <th>效率指標</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(item, index) in props.tableData" :key="index">
                        <td class="text-left-align">{{ item.name }}</td>

                        <td>
                            <span class="type-badge" :class="item.type.toLowerCase()">
                                {{ item.type }}
                            </span>
                        </td>

                        <td>{{ formatCurrency(item.totalExpenditure) }}</td>
                        <td>{{ formatCurrency(item.avgExpenditure) }}</td>
                        <td>{{ item.ratio }}%</td>
                        <td>{{ item.rank }}</td>
                        <td :style="{ color: item.yoy.startsWith('+') ? '#2E7D32' : '#C62828' }">
                            {{ item.yoy }}
                        </td>
                        <td>{{ item.efficiency }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
const props = defineProps({
    // 新增：標題 (如 BOT, ROT)
    tableData: {
        type: Array,
        default: []
    },
});


// 金額格式化工具 (NT$ 123,456)
const formatCurrency = (val) => {
    if (typeof val !== 'number') return val;
    return `NT$ ${val.toLocaleString()}`;
};
</script>

<style scoped>
/* 使用變數方便統一調色 */
.analysis-card {
    --header-bg: #F4A259;
    --header-hover-bg: #f49541;
    /* 表頭橘色 */
    --header-text: #FFFFFF;
    /* 表頭文字白 */
    --row-bg: #FFFCF7;
    --row-hover-bg: #fcf4e6;
    /* 內容背景 (極淡的米橘色) */
    --border-color: #F8D7B0;

    /* 底部邊框顏色 */
    --text-primary: #333333;
    /* 主要文字 */

    /* width: 100%; */
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    /* 輕微陰影 */
    font-family: 'Microsoft JhengHei', sans-serif;
}

.card-title {
    letter-spacing: 0.5px;
    text-align: left;
    font: normal normal bold 20px/27px Microsoft JhengHei;
    letter-spacing: 0.68px;
    color: #000000;
}

/* 表格容器 RWD */
.table-responsive {
    width: 100%;
    overflow-x: auto;
    /* 手機版橫向捲動 */
}

.analysis-table {
    width: 100%;
    border-collapse: collapse;
    /* 移除單元格間隙 */
    min-width: 800px;
    /* 防止內容擠在一起 */
    transition: all 0.3s ease-in-out;
    box-shadow: var(--shadow-md);
    overflow: hidden;
}

.analysis-table:hover {
    box-shadow: var(--shadow-lg);
}

/* 表頭樣式 */
.analysis-table th {
    /* background-color: var(--header-bg); */
    padding: 12px 40px;
    font-weight: 500;
    white-space: nowrap;
    text-align: left;
    font: normal normal bold 14px/19px Microsoft JhengHei;
    letter-spacing: 0.48px;
    color: #FFFFFF;
    transition: all 0.3s ease-in-out;
}

.analysis-table th:hover {
    transform: scale(1.03);
    font-weight: 1000;
    background-color: var(--header-hover-bg);
}

/* 內容樣式 */
.analysis-table td {
    /* background-color: var(--row-bg); */
    padding: 16px 40px;
    font-size: 14px;
    text-align: center;
    border-bottom: 1px solid var(--border-color);
    /* 橘色系底線 */
    white-space: nowrap;
    text-align: left;
    font: normal normal normal 14px/19px Microsoft JhengHei;
    letter-spacing: 0.48px;
    color: #000000;
    transition: all 0.3s ease-in-out;
}

.analysis-table td:hover {
    transform: scale(1.03);
    font-weight: 1000;
    /* background: var(--row-hover-bg); */
}

.analysis-table tr {
    background-color: var(--row-bg);
    padding: 16px 40px;
    font-size: 14px;
    text-align: center;
    border-bottom: 1px solid var(--border-color);
    /* 橘色系底線 */
    white-space: nowrap;
    text-align: left;
    font: normal normal normal 14px/19px Microsoft JhengHei;
    letter-spacing: 0.48px;
    color: #000000;
    transition: all 0.3s ease-in-out;
}

.analysis-table tr:hover {
    transform: scale(1.015);
    background: var(--row-hover-bg);
}

/* 第一欄 (場域) 文字靠左比較好看，若要置中可移除 */
.text-left-align {
    /* text-align: left !important; */
    /* 圖片看起來是置中，所以我先註解掉，您可以依需求打開 */
}

/* 最後一行移除底線 (可選) */
.analysis-table tr:last-child td {
    border-bottom: none;
}

/* 類型 Badge (ROT) */
.type-badge {
    display: inline-block;
    padding: 4px 12px;
    /* 膠囊狀 */
    font-size: 12px;
    font-weight: bold;
    letter-spacing: 0.5px;
    text-align: left;
    font: normal normal bold 12px/16px Microsoft JhengHei;
    letter-spacing: 0.41px;
    color: #F38837;
    background: #FFF2E1 0% 0% no-repeat padding-box;
    border: 1px solid #EFE0CC;
    border-radius: 12px;
    opacity: 1;
}

/* ROT 特定配色 */
.type-badge.rot {
    background-color: #FFF0E0;
    /* 淺橘底 */
    color: #F38837;
    /* 深橘字 */
    border: 1px solid #FFE0C2;
}

/* BOT 特定配色 (預留) */
.type-badge.bot {
    background-color: #E3F2FD;
    color: #1976D2;
    border: 1px solid #BBDEFB;
}

/* 公辦 特定配色 (預留) */
.type-badge.pub {
    background-color: #E8F5E9;
    color: #2E7D32;
    border: 1px solid #C8E6C9;
}
</style>