<script setup>
import ExpenseArrSearch from './ExpenseArrangement/ExpenseArrSearch.vue';
import ExpenseArrList from './ExpenseArrangement/ExpenseArrList.vue';
import CommonPagination from '../commons/CommonPagination.vue';
import { ref, watch, onMounted } from 'vue';
import tycgAPI from '../../assets/js/callAPI';
import { useShowTips } from '../../store/base';
// call API: 取得年度與全部場域、全部名稱，將其傳入 ExpenseArrSearch 組件中
// condition:
// 1. component form
// (V) 2. search btn click (yearSelect, orgSelect, typeSelect, page=1)
// (V) 3. choose expenseType (yearSelect, orgSelect, typeSelect, page=1)
// (V) 4. reset btn click - default (yearSelect, orgSelect, typeSelect, page=1) - 全部年度 全選 全部類型
// 5. choose target page - (yearSelect, orgSelect, typeSelect, page=current_page)

const tipsStore = useShowTips();
const { showToast } = tipsStore;

const defaultParamObj = {
  orgCode: 'all',
  yearSelect: '全部年度',
  typeSelect: 'all',
  pageNo: 1
};

const searchParamObj = ref({ ...defaultParamObj });

const tableList = ref([]);
const pageInfo = ref({
  totalItem: 0,
  currentPage: 1,
  itemPerPage: 15
});

// onMounted call list API...

// watch param obj change
watch(
  searchParamObj,
  (newObj) => {
    console.log('Search Param Obj 更新囉~', newObj);
    getTableList();
  },
  { deep: true }
);

onMounted(() => {
  getPlantList();
  // getTableList();
});

function getSearchParams(paramObj) {
  Object.assign(searchParamObj.value, paramObj);
}

function resetSearchParams(flag) {
  if (flag) Object.assign(searchParamObj.value, { ...defaultParamObj });
}

function resetTypeSelectParam(typeSelect) {
  if (searchParamObj.value.typeSelect !== typeSelect) {
    searchParamObj.value.typeSelect = typeSelect;
  }
}

// Go to another list page
function goToTargetPage(page) {
  // emit pageNo to ExpenseArrangement.vue component
  console.log(page);
  searchParamObj.value.pageNo = page;
}

async function getPlantList() {
  const resData = await tycgAPI.GET(`${import.meta.env.VITE_APP_DOMAIN}/expense/plant/list`);
  if (typeof resData === 'object') {
    localStorage.setItem('palntList', JSON.stringify(resData));
  } else {
    console.log(resData);
    // show tips... 功能待補...
  }
}

// 需再加上全部年度的取得方法

async function getTableList() {
  console.log('----- call api and get related info -----');
  const apiData = {
    userData: '',
    tokenData: '',
    orgCode: searchParamObj.value.orgCode,
    yearSelect: searchParamObj.value.yearSelect,
    typeSelect: searchParamObj.value.typeSelect,
    pageNo: searchParamObj.value.pageNo,
    itemPerPage: pageInfo.value.itemPerPage
  };

  // const resObj = tycgAPI.POST(getExpenseListUrl, apiData);
  // API 取得資料處理
  console.log(apiData);
  const resData = await tycgAPI.GET(`${import.meta.env.VITE_APP_DOMAIN}/expense/list`);
  if (typeof resData === 'object') {
    console.log(resData);
    // 資料處理...
    // 渲染 table List, pagination componenet
  } else {
    console.log(resData);
    // show tips... 功能待補...
  }
}

// call API: 取得清單詳細資料與分頁資訊，傳入 ExpenseArrList 組件中
const testTableList = [
  {
    orgName: '龜山',
    orgCode: 'TY01',
    expenseType: 'ROT',
    year: '2025年',
    budgetTotal: '36,704,576',
    accountTotal: '33,221,352',
    accExpense: '29,071,170',
    accExecuteRate: '80.99%'
  },
  {
    orgName: '桃園北區',
    orgCode: 'TY07',
    expenseType: 'BOT',
    year: '2025年',
    budgetTotal: '54,180,853',
    accountTotal: '51,271,648',
    accExpense: '37,845,453',
    accExecuteRate: '69.85%'
  }
];
</script>

<template>
  <div
    id="container"
    class="max-w-[1800px] mx-auto bg-[var(--card-background)] rounded-[16px] shadow-[var(--shadow-lg)] overflow-hidden border border-[var(--border-color)] animate-[fadeIn_0.5s_ease-out]"
  >
    <!-- <ExpenseArrHeader />-->
    <div
      class="text-white p-[30px] relative overflow-hidden bg-[linear-gradient(135deg,var(--primary-light)_0%,var(--primary-color)_100%)]"
    >
      <div class="relative z-[1]">
        <div>
          <h1 class="flex items-center gap-3 mb-2 text-[28px] font-bold">
            <font-awesome-icon icon="fa-solid fa-building" />
            場域支出管理
          </h1>
        </div>
      </div>
    </div>
    <div id="mainContent" class="p-[30px]">
      <ExpenseArrSearch
        :default-filter-param="{ ...defaultParamObj }"
        @get-search-param="getSearchParams"
        @reset-search-param="resetSearchParams"
        @type-select-reset="resetTypeSelectParam"
      />
      <ExpenseArrList :table-list="testTableList" />
      <CommonPagination :page-data="pageInfo" @get-page="goToTargetPage" />
    </div>
  </div>
</template>
