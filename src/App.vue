<!-- <template>
  <div class="w-screen h-screen grid place-items-center">
    <div class="flex flex-col items-center gap-2">
      <p>{{ baseStore.test }}</p>
      <button class="px-2 py-1 rounded bg-gray-300" @click="changeText">點我更新</button>
      <button class="px-2 py-1 rounded bg-gray-300" @click="baseStore.$reset">點我復原</button>
    </div>
    <div>
      <p>Test API result</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useBaseStore } from './store/base';
import tycgAPI from './assets/js/callAPI';

const baseStore = useBaseStore();

function changeText() {
  if (baseStore.test === '我更新了!!') {
    baseStore.test = '我又更新了!!!!!!!';
  } else {
    baseStore.test = '我更新了!!';
  }
}

onMounted(async () => {
  const resStr = await tycgAPI.GET('/Test/hello');
  console.log(resStr);
});
</script> -->
<!-- <script setup>
import MessageToast from './components/commons/MessageToast.vue';
</script>
<template>
  <router-view />
  <message-toast />
</template> -->
<template>
  <!-- 容器結構不變 -->
  <div id="app" class=" w-full " style="background: #E4E4E4 0% 0% no-repeat padding-box;">
    <div class="banner " style="background-image: url('/IconImg/bannerYellow.png')">
      <div class="bannertit pt-5 pb-2">給付資訊</div>
      <!-- ===== Header ===== -->
      <header>
        <!-- .wrapper 負責水平置中和限制最大寬度 -->
        <div class="wrapper">
          <nav class="containerfornav">
            <!-- 導航項目不變 -->
            <keep-alive>
              <div class="box" v-for="i in 6" :key="i">
                <div v-if="i == 1" class="icon"></div>
                <RouterLink v-if="i == 2" :to="{ name: 'ExpenditureExecution' }">支出執行總覽</RouterLink>
                <RouterLink v-if="i == 3" :to="{ name: 'ProcessingCost' }">單位處理成本</RouterLink>
                <RouterLink v-if="i == 4" :to="{ name: 'BudgetManagement' }">場域預算管理</RouterLink>
                <RouterLink v-if="i == 5" :to="{ name: 'fieldExpenditureManagement' }">場域支出管理</RouterLink>
                <!-- <RouterLink v-if="i == 5" to="/expense/ShowToast">彈跳視窗頁面測試</RouterLink> -->


              </div>
            </keep-alive>
          </nav>
        </div>
      </header>
    </div>

    <!-- ===== Main Content ===== -->
    <!-- .content 現在負責限制最大寬度和置中 -->
    <main class="content">
      <RouterView />
    </main>
  </div>

  <!-- ===== Footer (可選) ===== -->
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
const parentData = ref(null);
// 安全性：設定父層的網址 (Host App)
const ALLOWED_ORIGIN = 'http://localhost:5174';

const handleMessage = (event) => {
  // 1. 安全性檢查
  if (event.origin !== ALLOWED_ORIGIN) return;

  const { type, payload } = event.data;

  // 2. 接收父層傳來的初始化資料
  if (type === 'INIT_DATA') {
    console.log('Vue 3 收到資料:', payload);
    parentData.value = payload;
  }
};
onMounted(() => {
  document.title = '水務給付測試系統'
  window.addEventListener('message', handleMessage);

  // 3.【關鍵】主動發送握手訊號
  window.parent.postMessage({ type: 'CHILD_READY' }, ALLOWED_ORIGIN);
});

onUnmounted(() => {
  window.removeEventListener('message', handleMessage);
});
</script>

<style scoped>
@import "tailwindcss";

/* ===== 關鍵修正 1: 全域 Box-sizing 設定 (保留) ===== */
/* 確保 padding 不會撐大元素 */
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0px;
  /* height: 100%; */
  width: 100%;
  font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  background: #E4E4E4 0% 0% no-repeat padding-box;
}

:root {
  /* ===== 關鍵修正 2: 設定內容最大寬度變數 ===== */
  /* 你可以調整這個值 (例如 1200px, 1440px) */
  --min-content-width: 1300px;
  --primary-color: #1976d2;
  --primary-light: #e3f2fd;
  --primary-dark: #1565c0;
  --secondary-color: #2196f3;
  --accent-color: #ff9800;
  --success-color: #4caf50;
  --warning-color: #ff9800;
  --error-color: #f44336;
  --text-primary: #333333;
  --text-secondary: #666666;
  --border-color: #e0e0e0;
  --background-color: #f5f5f5;
  --card-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  --hover-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  /* 主要顏色變數 */
  --card-background: #ffffff;
  --text-light: #90a4ae;
  --shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
  --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  /* 場域類型顏色變數 (不變) */
  --bot-bg: #e3f2fd;
  --bot-color: #1565c0;
  --bot-border: #bbdefb;
  --rot-bg: #f3e5f5;
  --rot-color: #7b1fa2;
  --rot-border: #ce93d8;
  --ot-bg: #e8f5e8;
  --ot-color: #2e7d32;
  --ot-border: #a5d6a7;
  --otr-bg: #fff3e0;
  --otr-color: #ef6c00;
  --otr-border: #ffcc80;
  --otpip-bg: #fce4ec;
  --otpip-color: #c2185b;
  --otpip-border: #f8bbd9;
}

/* ===== Header (針對對齊的修改) ===== */
header {
  position: sticky;
  /* top: 0; */
  z-index: 1000;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  background: #58554D99 0% 0% no-repeat padding-box;
  width: 100%;

}

header .wrapper {
  /* 應用最大寬度 */
  min-width: var(--min-content-width);
  max-width: 70%;
  height: 100%;
  margin: 0 auto;
  display: flex;
  justify-content: center;
}

/* ===== Main Container (app) and Content ===== */
.container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: 100%;
}

.content {
  /* ===== 關鍵修正 3: 將最大寬度和置中應用到 Main 內容區 ===== */
  max-width: var(--max-content-width);
  width: 100%;
  margin: 0 auto;
  /* 水平置中 */
  /* padding: 2rem 1rem; */
  /* 增加邊距，避免內容緊貼邊緣 */

  flex: 1;
  /* 讓內容區自動撐開剩餘高度 */
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* 確保 nav 容器和 box 設置正確 */
.containerfornav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  height: 100%;
}

.containerfornav a:hover {
  background: #F5A62FA6 0% 0% no-repeat padding-box;
}

.containerfornav a.router-link-exact-active {
  font-weight: 100%;
  background: #F5A62FA6 0% 0% no-repeat padding-box;
}

.box {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}



/* (其他 nav/icon 樣式不變，確保正確顯示) */
nav a {
  width: 100%;
  height: 100%;

  display: flex;
  align-items: center;
  /* 上下置中 */
  justify-content: center;
  /* 左右置中 */

  text-decoration: none;
  transition: background-color 0.3s;
  border-radius: 4px;
  font-weight: 700;
  font-size: 18px;
  font-family: Microsoft JhengHei, sans-serif;
  white-space: nowrap;
  letter-spacing: 0.61px;
  color: #FFFFFF;
}






.icon {
  width: 50px;
  height: 50px;
  background-image: url('/assets/img/logo.png');
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}

.banner {
  min-height: 140px;
  display: grid;
  /* 定義 2 列：上(60px) 下(150px) */
  grid-template-rows: 60% 40%;

  /* 新增：消除可能預設的 margin/padding */
  padding: 0;
  margin: 0;
  background-image: url('/IconImg/bannerYellow.png');
  background-size: cover;
  /* 不變形，可能裁切 */
  background-position: center;
  /* 從中間裁 */
  background-repeat: no-repeat;
}

.bannertit {
  text-align: center;
  font: normal normal bold 40px/52px Microsoft New Tai Lue;
  letter-spacing: 1.36px;
  color: #FFFFFF;
  text-shadow: 0px 1px 4px #000000;
  opacity: 1;
  margin: auto;
}
</style>
