<template>
    <div class="budget-card">
        <!-- 1. 頭部區域 -->
        <div class="card-header">
            <div class="flex items-center gap-2 mx-auto ">
                <!-- 圖標 (使用簡單 SVG 或您的 Icon 元件) -->
                <div class="icon-wrapper">
                    <img src="/IconImg/nameitem.svg" width="25" height="25" alt="icon" />
                </div>
                <span class="title-text">{{ title }}</span>
                <!-- Badge: 使用您定義的 otr 樣式 (橘色系) -->
                <span v-if="props.modelValue === 'view'" class="type-badge otr ml-4">{{ percentage.toFixed(0) }}</span>
            </div>

            <!-- 右上角功能按鈕 -->
            <button v-if="props.modelValue === 'view'" class="action-btn absolute right-0" @click="$emit('toggleView', {
                'title': props.title,
                'Expenditure': props.expenditure,
            })">
                <img src="/IconImg/chart.svg" width="25" height="25" alt="icon" />
            </button>
        </div>

        <!-- 2. ECharts 圖表區域 -->
        <div class="chart-container">
            <div ref="chartRef" class="echarts-dom"></div>
        </div>

        <!-- 3. 底部數據區域 -->
        <div class="card-footer">
            <!-- 累積支出 -->
            <div class="stat-box">
                <div class="stat-label">累積支出</div>
                <div class="stat-value">NT$ {{ formatCurrency(expenditure) }}</div>
            </div>

            <!-- 年度預算 -->
            <div class="stat-box">
                <div class="stat-label">年度預算</div>
                <div class="stat-value">NT$ {{ formatCurrency(budget) }}</div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue';
import * as echarts from 'echarts';

// 定義 Props，讓外部傳入數據
// 在 BudgetExecutionChart.vue 內

const props = defineProps({
    // 新增：標題 (如 BOT, ROT)
    title: {
        type: String,
        default: '專案名稱'
    },
    // 原有：預算
    budget: {
        type: Number,
        default: 0
    },
    // 原有：支出
    expenditure: {
        type: Number,
        default: 0
    },
    modelValue: {
        type: String,
        default: 'view'
    }
});
// 2. 定義發出的事件
const emit = defineEmits(['toggleView']);

const chartRef = ref(null);
let myChart = null;
let resizeObserver = null;

// 計算執行率 (支出 / 預算 * 100)
const percentage = computed(() => {
    if (!props.budget || props.budget === 0) return 0;
    return ((props.expenditure / props.budget) * 100);
});

// 格式化金額 (NT$ 12,345,678)
const formatCurrency = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
};

// 取得 CSS 變數的值 (為了讓 ECharts 顏色與 CSS 變數同步)
const getCssVar = (name) => {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
};

const initChart = () => {
    if (!chartRef.value) return;

    // 確保 DOM 已經渲染
    myChart = echarts.init(chartRef.value);

    // 獲取您 CSS 定義的顏色
    // 優先使用 CSS 變數，若無則使用預設 hex
    const accentColor = getCssVar('--accent-color') || '#F38837';
    const textPrimary = getCssVar('--text-primary') || '#333333';
    const textSecondary = getCssVar('--text-secondary') || '#666666';

    const option = {
        // ===== 中央標題（數字 + 說明文字）=====
        title: {
            // 主標題文字，這裡顯示百分比
            text: `${percentage.value.toFixed(1)}%`,


            // 副標題文字
            subtext: '累積執行率',

            // X 軸位置（相對整個 chart 容器）
            // 'center' 等同於 '50%'
            // 若覺得視覺不正，可微調成 '48%'、'52%'
            left: '50%',

            // Y 軸位置（相對整個 chart 容器）
            // 'center' 容易看起來偏下，建議用百分比微調
            top: '75%',

            // 主標與副標之間的間距（px）
            itemGap: 10,

            // 主標（百分比）的文字樣式
            textStyle: {
                color: '#f38837',        // 主色（橘色）
                fontSize: 30,              // 字體大小
                fontWeight: 'bold',        // 粗體
                fontFamily: 'Microsoft JhengHei'
            },
            // 副標（說明文字）的樣式
            subtextStyle: {
                color: textSecondary,      // 次要文字色
                fontSize: 14,
                fontWeight: 'bold'
            },

            // 讓 title 文字以「中心」對齊
            textAlign: 'center'
        },

        // ===== Tooltip（滑鼠移過去顯示）=====
        tooltip: {
            trigger: 'item',
            formatter: '{b}: NT$ {c} ({d}%)'
        },

        // ===== 圓環圖本體 =====
        series: [
            {
                name: '預算執行',
                type: 'pie',

                // 內外半徑 → 甜甜圈厚度
                radius: ['45%', '70%'],

                // 圓心位置（和 title 無直接關聯）
                center: ['50%', '38%'],

                avoidLabelOverlap: false,

                // 關閉圖表本身的 label
                label: { show: false },
                labelLine: { show: false },

                data: [
                    {
                        value: props.expenditure,
                        name: '累積支出',
                        itemStyle: {
                            color: accentColor,
                            borderRadius: 0,
                            borderWidth: 0,
                            borderColor: '#fff'
                        }
                    },
                    {
                        value: props.budget - props.expenditure,
                        name: '剩餘預算',
                        itemStyle: {
                            color: '#f0f0f0',
                            borderRadius: 0,
                            borderWidth: 2,
                            borderColor: '#fff'
                        },
                        emphasis: {
                            scale: false,
                            itemStyle: { color: '#f0f0f0' }
                        }
                    }
                ],
                animation: true,
                animationDuration: 500,
                animationEasing: 'cubicOut'
            }
        ]
    };


    myChart.setOption(option);
};

// 監聽數據變化重繪
watch(() => [props.budget, props.expenditure], () => {
    if (myChart) {
        // 簡單更新不需要 dispose，直接 setOption 即可
        initChart();
    }
});

// Lifecycle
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

const handleResize = () => {
    if (myChart) myChart.resize();
};
</script>

<style scoped>
/* 
  這裡直接使用您提供的 CSS 變數系統 
*/
@import "tailwindcss";

/* 子元件 CSS */
.budget-card {
    background: #FFFFFF 0% 0% no-repeat padding-box;
    border-radius: 16px;
    box-shadow: var(--shadow-md);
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
}

.budget-card:hover {
    box-shadow: var(--shadow-lg);
}

/* Header */
.card-header {
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    margin-bottom: 10px;
}

.icon-wrapper {
    color: var(--text-primary);
    display: flex;
    align-items: center;
}

.title-text {
    font-size: 20px;
    font-weight: 700;
    color: var(--text-primary);
    font: normal normal bold 20px/27px Microsoft JhengHei;
    letter-spacing: 0.68px;
    color: #000000;
}

.action-btn {
    background: none;
    border: none;
    color: var(--text-secondary);
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    transition: var(--transition);
}

.action-btn:hover {
    background-color: rgba(0, 0, 0, 0.05);
}

/* Chart */
.chart-container {
    width: 100%;
    height: 270px;
    position: relative;
    margin: 10px auto;
}

.echarts-dom {
    width: 100%;
    height: 100%;
}

/* Footer Stats */
.card-footer {
    display: flex;
    gap: 16px;
}

.stat-box {
    flex: 1;
    /* 使用您提供的 --otr-bg (Orange Type Background) */
    background: var(--otr-bg);
    border: 1px solid var(--otr-border);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
    transition: var(--transition);
    background: #FFF9F2 0% 0% no-repeat padding-box;
    border: 1px solid #FFE7CE;
    transition: all 0.3s ease-in-out;
}

.stat-box:hover {
    transform: translateY(-2px);
}

.stat-box:hover .stat-label {
    font-weight: 1000;
    transform: scale(1.03);

}

.stat-box:hover .stat-value {
    font-weight: 1000;
    transform: scale(1.03);

}

.stat-label {
    font-size: 14px;
    font-weight: 600;
    text-align: left;
    font: normal normal bold Microsoft JhengHei;
    letter-spacing: 0.48px;
    color: #000000;
    transition: all 0.3s ease-in-out;
}

.stat-value {
    font-size: 16px;
    font-weight: 700;
    /* 使用您提供的 --accent-color (對應橘色/重點色) */
    font: normal normal bold Microsoft JhengHei;
    white-space: nowrap;
    letter-spacing: 0.54px;
    color: #f38837;
    transition: all 0.3s ease-in-out;
}

/* 確保 Badge 樣式正確引用您的 global css，但這裡稍微微調大小 */
.type-badge {
    padding: 2px 8px;
    font-size: 16px;
    border: 1px solid #EFE0CC;
    font: normal normal bold Microsoft JhengHei;
    letter-spacing: 0.48px;
    color: #F38837;
    border: 1px solid #EFE0CC;
    border-radius: 13px;
}
</style>