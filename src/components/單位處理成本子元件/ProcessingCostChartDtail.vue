<template>
    <!-- 外層容器：繼承全域 CSS 變數 -->

    <div class="budget-card">
        <!-- 2. 動態副標題 -->
        <div class="chart-subtitle">
            {{ orgName + '水資中心 歷年度單位處理成本趨勢' }}
        </div>
        <!-- 3. ECharts 圖表繪製區 -->
        <div class="chart-body">
            <div ref="chartRef" class="echart-container"></div>
        </div>

        <!-- 4. 底部資訊欄 (根據視圖切換內容與顏色) -->

        <!-- 情況 A: 累積趨勢 (綠色樣式) -->
        <div v-if="props.currentView === 'cumulative' && ((monthExpenditure[11] / BudtotalAmount) * 100) <= 100"
            class="chart-footer-info footer-green">
            預算使用率: <span class="highlight">{{ ((monthExpenditure[11] / BudtotalAmount) * 100).toFixed(2) }}%</span>
            <!-- | 契約使用率: <span class="highlight">71.9%</span> -->
        </div>
        <div v-if="props.currentView === 'cumulative' && ((monthExpenditure[11] / BudtotalAmount) * 100) >= 100"
            class="chart-footer-info footer-red">
            注意預算控制！預算使用率: <span class="highlight">{{ ((monthExpenditure[11] / BudtotalAmount) * 100).toFixed(2)
            }}%</span>
            <!-- | 契約使用率: <span class="highlight">71.9%</span> -->
        </div>

        <!-- 情況 B: 年度比較 (橘色樣式) -->
        <div v-if="props.currentView != 'cumulative'" class="chart-footer-info footer-orange">
            三年支出變化
            <span v-for="(c, i) in changes.slice(1)" :key="i">
                {{ c.percentageChange }}%{{ i < changes.length - 2 ? ' · ' : '' }} </span>
                    · 保持穩定
        </div>

    </div>

</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch, computed } from 'vue';
import * as echarts from 'echarts';

// ==========================================
// 狀態管理
// ==========================================
// const currentView = ref('cumulative'); // 'cumulative' | 'annual'
const chartRef = ref(null);
let myChart = null;
let resizeObserver = null;
const props = defineProps({
    // 新增：標題 (如 BOT, ROT)
    orgName: {
        type: String,
        default: '專案名稱'
    },
    orgCode: {
        type: String,
        default: '專案代號'
    },
    remark: {
        type: String,
        default: '某某預算'
    },
    //累積支出(今年)
    monthExpenditure: {
        type: Array,
        default: []
    },



    YearData: {
        type: Array,
        default: []
    },


    currentView: {
        type: String,
        default: 'cumulative'
    },
    color: {
        type: Number,
        default: 0
    },

})

// ==========================================
// 假資料定義 (Mock Data)
// ==========================================

// --- 資料 A: 累積趨勢 (月度) ---
const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];


const monthExpenditure = computed(() =>
    props.monthExpenditure
        .filter(item => item.orgCode === props.orgCode)
        .map(item => Number(item.Total))
)
// const year = String(new Date().getFullYear());// 取得當前年份
const year = '2025';// 取得當前年份
const thisyearint = parseInt(year);
const targetYears = [thisyearint - 2, thisyearint - 1, thisyearint];


// --- 資料 B: 年度比較 (年度) ---
const yearExpenditure = computed(() => {
    return targetYears.map(year => {
        // 2. 在原始資料中尋找「符合年份」且「符合部門」的資料
        const foundItem = props.YearData.find(item =>
            item.expenseYear == year &&
            item.orgCode === props.orgCode
        );

        // 3. 如果找到了，回傳 TOTAL；沒找到 (undefined) 就回傳 0
        // 注意：這裡取的是 item.TOTAL (金額)，不是 item.expenseYear
        return foundItem ? Number(foundItem.TOTAL) : 0;
    });
});

// const years = ['2020年', '2021年', '2022年', '2023年', '2024年', '2025年'];
// 年度預算 (藍色折線) - 稍微波動
// const yearBudget = [44500000, 45200000, 43800000, 43500000, 44200000, 43000000];
// // 累積支出 (橘色長條)
// const yearExpenditure = [27500000, 28800000, 26500000, 26500000, 26500000, 26500000];
const colors = ['#f44336', '#4285f4', '#9c27b0', '#4caf50', '#A59333', '#009688'];

/**
 * 取得進位後的整數 (支援正負數)
 * @param {number} val 原始數值
 * @param {string} direction 'up' (遠離0) | 'down' (靠近0)
 */
const getRoundedValue = (val, direction = 'up') => {
    if (val === 0) return 0;

    const isNegative = val < 0;
    const absVal = Math.abs(val);

    // 取得數量級 (例如 1234 -> 1000, -500 -> 100)
    const magnitude = Math.pow(10, Math.floor(Math.log10(absVal)));

    let result;
    if (direction === 'up') {
        // 1234 -> 2000, -1234 -> -2000
        result = Math.ceil(absVal / magnitude) * magnitude;
    } else {
        // 1234 -> 1000, -1234 -> -1000
        result = Math.floor(absVal / magnitude) * magnitude;
    }

    return isNegative ? -result : result;
};


const changes = computed(() => {
    return yearExpenditure.value.map((current, index) => {
        if (index === 0) return { absoluteChange: '-', percentageChange: '-' }
        const prev = yearExpenditure.value[index - 1]
        const absoluteChange = current - prev
        const percentageChange = ((absoluteChange / prev) * 100).toFixed(2)
        return { absoluteChange, percentageChange }
    })
})


// ==========================================
// 圖表配置生成器 (Option Generators)
// ==========================================

/**
 * 取得「累積趨勢」的 ECharts 配置
 */
const getCumulativeOption = () => {
    console.log('監聽更新', props.orgName);
    // 1. 合併所有資料點找出極值
    const allValues = [...monthExpenditure.value];
    const rawMin = Math.min(...allValues);
    const rawMax = Math.max(...allValues);

    // 2. 計算 y 軸範圍
    // yMin: 如果是正數就給 0，如果是負數就往下進位 (-1234 -> -2000)
    const yMin = rawMin >= 0 ? 0 : getRoundedValue(rawMin, 'up');

    // yMax: 向上進位 (1234 -> 2000)
    const yMax = getRoundedValue(rawMax, 'up');
    return {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross' },
            formatter: (params) => {
                let res = params[0].name + '<br/>';
                params.forEach(item => {
                    res += `${item.marker} ${item.seriesName}: NT$${item.value.toLocaleString()}<br/>`;
                });
                return res;
            }
        },
        legend: {
            data: ['累積單位處理成本'],
            bottom: 0,
            left: 'left'
        },
        // grid: { left: '1%', right: '1%', bottom: '10%', top: '5%', containLabel: true },
        xAxis: {
            type: 'category',
            boundaryGap: false, // 折線圖貼邊
            data: months,
            axisLine: { lineStyle: { color: '#e0e0e0' } },
            axisLabel: { color: '#666666' }
        },
        yAxis: {
            type: 'value',
            min: yMin,
            max: yMax,
            name: '單位支出(元/噸)',      // 顯示的文字
            nameLocation: 'middle',     // 位置：置中 (middle) 或 頂端 (end)
            nameGap: 70,                // 與軸線的距離 (因為你的金額有 NT$xxx，距離要拉大才不會重疊)
            nameRotate: 90,             // 旋轉 90 度 (垂直顯示)
            nameTextStyle: {            // 文字樣式
                color: '#666666',
                fontSize: '12px',
                fontWeight: 'bold'
            },
            interval: getRoundedValue((yMax - yMin), 'up') / 10,
            axisLabel: { color: '#666666', formatter: (val) => `NT$${val.toLocaleString()}` },
            splitLine: { lineStyle: { color: '#f0f0f0' } }
        },
        series: [
            {
                name: '累積單位處理成本',
                type: 'line',
                // stack: 'Total',
                symbol: 'circle',
                symbolSize: 10,
                itemStyle: { color: '#ff9800' },
                areaStyle: {
                    origin: 'start',
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(255, 152, 0, 0.5)' },
                        { offset: 1, color: 'rgba(255, 152, 0, 0.1)' }
                    ])
                },
                data: monthExpenditure.value
            },
        ],
        // 2. 媒體查詢 (這裡設定不同寬度下的 Grid)
        media: [
            {
                query: {
                    maxWidth: 1700,
                    minWidth: 1300
                },
                option: {
                    grid: {
                        left: '4%',  // 寬螢幕時，左邊強制留白 15% (如你原先設定)
                        right: '2%',
                        top: '6%',
                        bottom: '14%',
                        containLabel: true
                    },
                    yAxis: {
                        nameLocation: 'middle', // 維持在中間
                        nameRotate: 90,
                        nameGap: 130,
                    }
                }
            },
            {
                query: {
                    maxWidth: 1300,
                    minWidth: 800
                },
                option: {
                    grid: {
                        left: '4%',  // 寬螢幕時，左邊強制留白 15% (如你原先設定)
                        right: '2%',
                        top: '6%',
                        bottom: '14%',
                        containLabel: true
                    },
                    yAxis: {
                        nameLocation: 'middle', // 維持在中間
                        nameRotate: 90,
                        nameGap: 110,
                    }
                }
            },
            {
                query: {
                    maxWidth: 800  // 當容器寬度小於等於 768px 時
                },
                option: {
                    grid: {
                        left: '8%',   // 窄螢幕時，左邊留白少一點
                        right: '2%',
                        top: '5%',   // 上方留白多一點 (避免標題擋住)
                        bottom: '10%',
                        containLabel: true // 自動計算標籤距離
                    },
                    // 進階技巧：窄螢幕時也可以改變 Y 軸文字位置，比較不佔空間
                    yAxis: {
                        nameLocation: 'middle', // 改放到頂部
                        nameGap: 120,
                    }
                }
            }

        ],

        animation: true,
        animationDuration: 500,
        animationEasing: 'cubicOut'

    };
};

/**
 * 取得「年度比較」的 ECharts 配置
 */
const getAnnualOption = () => {
    console.log('監聽更新', props.orgName);
    // 1. 合併所有資料點找出極值
    const allValues = [...yearExpenditure.value];
    const rawMin = Math.min(...allValues);
    const rawMax = Math.max(...allValues);
    // 2. 計算 y 軸範圍
    // yMin: 如果是正數就給 0，如果是負數就往下進位 (-1234 -> -2000)
    const yMin = rawMin >= 0 ? 0 : getRoundedValue(rawMin, 'up');

    // yMax: 向上進位 (1234 -> 2000)
    const yMax = getRoundedValue(rawMax, 'up');
    return {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' }, // 長條圖適合用 shadow
            textStyle: {
                fontSize: 16,        // 字體大小
                fontFamily: 'Microsoft JhengHei',      // 文字顏色 (預設通常是白色)
                color: '#000000'
            },
            formatter: (params) => {
                const year = params[0].axisValue; // xAxis 的值（數字）
                let res = `${year}年<br/>`;

                params.forEach(item => {
                    res += `${item.marker} ${item.seriesName}: NT$${item.value.toLocaleString()}<br/>`;
                });
                return res;
            }
        },
        legend: {
            data: ['累積單位處理成本'], // 少了契約金額
            bottom: 0,
            left: 'left'
        },
        xAxis: {
            type: 'category',
            boundaryGap: true, // 長條圖通常需要間隙
            data: targetYears,
            axisLine: { lineStyle: { color: '#e0e0e0' } },
            axisLabel: {
                color: '#666666',
                formatter: (value) => `${value}年`,
            }
        },
        yAxis: {
            type: 'value',
            min: yMin,
            max: yMax,
            name: '單位支出(元/噸)',      // 顯示的文字
            nameLocation: 'middle',     // 位置：置中 (middle) 或 頂端 (end)
            nameGap: 70,                // 與軸線的距離 (因為你的金額有 NT$xxx，距離要拉大才不會重疊)
            nameRotate: 90,             // 旋轉 90 度 (垂直顯示)
            nameTextStyle: {            // 文字樣式
                color: '#666666',
                fontSize: 14,
                fontWeight: 'bold'
            },
            interval: getRoundedValue((yMax - yMin), 'up') / 10,
            axisLabel: { color: '#666666', formatter: (val) => `NT$${val.toLocaleString()}` },
            splitLine: { lineStyle: { color: '#f0f0f0' } }
        },
        series: [
            {
                name: '累積單位處理成本',
                type: 'bar', // 改為長條圖
                barWidth: '30%', // 控制長條寬度
                itemStyle: {
                    color: '#fba854', // 淺橘色
                    borderRadius: [2, 2, 0, 0]
                },
                data: yearExpenditure.value
            }
        ],
        media: [
            {
                query: {
                    maxWidth: 1700,
                    minWidth: 1300
                },
                option: {
                    grid: {
                        left: '4%',  // 寬螢幕時，左邊強制留白 15% (如你原先設定)
                        right: '2%',
                        top: '6%',
                        bottom: '14%',
                        containLabel: true
                    },
                    yAxis: {
                        nameLocation: 'middle', // 維持在中間
                        nameRotate: 90,
                        nameGap: 130,
                    }
                }
            },
            {
                query: {
                    maxWidth: 1300,
                    minWidth: 800
                },
                option: {
                    grid: {
                        left: '4%',  // 寬螢幕時，左邊強制留白 15% (如你原先設定)
                        right: '2%',
                        top: '6%',
                        bottom: '14%',
                        containLabel: true
                    },
                    yAxis: {
                        nameLocation: 'middle', // 維持在中間
                        nameRotate: 90,
                        nameGap: 110,
                    }
                }
            },
            {
                query: {
                    maxWidth: 800  // 當容器寬度小於等於 768px 時
                },
                option: {
                    grid: {
                        left: '8%',   // 窄螢幕時，左邊留白少一點
                        right: '2%',
                        top: '5%',   // 上方留白多一點 (避免標題擋住)
                        bottom: '10%',
                        containLabel: true // 自動計算標籤距離
                    },
                    // 進階技巧：窄螢幕時也可以改變 Y 軸文字位置，比較不佔空間
                    yAxis: {
                        nameLocation: 'middle', // 改放到頂部
                        nameGap: 120,
                    }
                }
            }

        ],
        animation: true,
        animationDuration: 500,
        animationEasing: 'cubicOut'
    };
};

// ==========================================
// 邏輯控制
// ==========================================

// 切換視圖函式
// 無條件進位到最高位數的計算屬性


// 更新圖表主要函式
const updateChart = async () => {
    if (!myChart) return;

    // 1. 等待 Vue DOM 更新 (避免外層容器因為 footer 變化而有些微高度改變)
    await nextTick();

    const option = props.currentView === 'cumulative'
        ? getCumulativeOption()
        : getAnnualOption();

    // 重要：第二個參數 true 代表 "notMerge"，即不合併舊的設定
    // 這樣切換圖表類型 (Line <-> Bar) 時才不會有殘留動畫或錯誤
    await myChart.setOption(option, true);

};

// 初始化
const initChart = () => {
    if (!chartRef.value) return;
    myChart = echarts.init(chartRef.value);
    updateChart();
};

// 視窗大小改變時重繪
const handleResize = () => {
    myChart && myChart.resize();
};
watch(
    () => [
        props.currentView,
        props.YearData
    ],
    () => {
        updateChart();
    }
);



// 生命週期掛鉤
// 定義一個計時器變數
let resizeTimer = null;

onMounted(() => {
    nextTick(() => {
        initChart();

        // 🔥 修改這裡：加入防抖 (Debounce) 機制
        resizeObserver = new ResizeObserver(() => {
            // 1. 如果有舊的計時器，先清除 (代表還在變動中，不要急著畫)
            if (resizeTimer) clearTimeout(resizeTimer);

            // 2. 設定一個新的計時器，延遲 100~200 毫秒後再執行
            resizeTimer = setTimeout(() => {
                if (myChart) {
                    myChart.resize(); // 確保這時候 CSS 動畫已經跑完了
                }
            }, 550); // 建議設 200ms，通常足夠讓 CSS transition 跑完
        });

        if (chartRef.value) {
            resizeObserver.observe(chartRef.value);
        }
    });
});

onUnmounted(() => {
    // 🔥 4. 清理 observer 和 chart
    if (resizeObserver) resizeObserver.disconnect();
    if (myChart) myChart.dispose();
});
</script>

<style scoped>
/* 
  Container 與基本文字設定 
  使用 CSS 變數繼承來符合系統設計
*/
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

.footer-red {
    background: #FBE9EB 0% 0% no-repeat padding-box;
    border: 1px solid #F8BBB8;
    text-align: left;
    font: normal normal normal 14px/19px Microsoft JhengHei;
    letter-spacing: 0.48px;
    color: #C62828;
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
    /* min-width: 1060px; */
}

.budget-card:hover {
    box-shadow: var(--shadow-lg);
}

/* RWD */
@media (max-width: 768px) {
    .chart-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
    }

    .toggle-group {
        width: 100%;
        justify-content: flex-end;
    }

    .chart-body {
        height: 300px;
    }
}
</style>