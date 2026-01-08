<script setup>
// import TypeButtons from '../../commons/TypeButtons.vue';
// import typeCSSControlls from '../../assets/js/utils';
// import FilterSelect from '../../elements/FilterSelect.vue';
import typeCSSControlls from '../../../assets/js/utils';
import { useShowTips } from '../../../store/base';
import ResetBtn from '../../elements/ResetBtn.vue';
import SearchBtn from '../../elements/SearchBtn.vue';
import { ref, watch } from 'vue';

const props = defineProps({
  defaultFilterParam: {
    type: Object,
    default: () => ({ orgCode: '', yearSelect: '', typeSelect: '' })
  }
});

const yearSelect = ref(props.defaultFilterParam.yearSelect);
const orgSelect = ref(props.defaultFilterParam.orgCode);
const typeSelect = ref(props.defaultFilterParam.typeSelect);

const emit = defineEmits(['getSearchParam', 'resetSearchParam', 'typeSelectReset']);

// 監測類別選擇，有變化
watch(typeSelect, (newValue) => {
  emit('typeSelectReset', newValue);
});

const tipsStore = useShowTips();
const { showToast } = tipsStore;

// --------- data for test ------------------------
const years = ['全部年度', '2025', '2024', '2023'];
// --------- data for test ------------------------

function sendSearchParam(year, orgCode, expenseType) {
  const paramObj = {
    orgCode: orgCode,
    yearSelect: year,
    typeSelect: expenseType
  };
  emit('getSearchParam', paramObj);
}

function resetSearchParams() {
  yearSelect.value = props.defaultFilterParam.yearSelect;
  orgSelect.value = props.defaultFilterParam.orgCode;
  typeSelect.value = props.defaultFilterParam.typeSelect;
  emit('resetSearchParam', true);
}

function getActiveClass(typeCode) {
  if (typeCode === 'all') return typeCSSControlls['active'];
  return typeCSSControlls[`${typeCode}`.toLowerCase() + 'Active'];
}

function updateTypeValue(typeItem) {
  // toast 顯示 效果
  showToast(`已篩選 : ${typeItem.typeName}`, 2000);
  typeSelect.value = typeItem.typeCode;
}
// component init...
const orgList = [];
const typeList = [];

orgList.push({ orgName: '全選', orgCode: 'all' });
typeList.push({ typeName: '全部類型', typeCode: 'all' });
const plantList = JSON.parse(localStorage.getItem('palntList'));
plantList.forEach((infoItem) => {
  orgList.push({ orgCode: infoItem.orgCode, orgName: infoItem.orgName });
  const typeExist = typeList.find((item) => item.typeCode === infoItem.typeCode);
  if (!typeExist) {
    typeList.push({ typeCode: infoItem.typeCode, typeName: infoItem.typeName });
  }
});
</script>

<template>
  <div
    class="relative p-[25px] bg-[linear-gradient(to_right,rgba(25,118,210,0.05),rgba(66,165,245,0.05)))] rounded-[12px] mb-[30px] border border-[var(--border-color)]"
  >
    <div class="text-base font-semibold text-[var(--primary-dark)] mb-5 flex items-center gap-2.5">
      <font-awesome-icon icon="fa-solid fa-magnifying-glass" />
      搜尋條件
    </div>
    <div class="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-5">
      <!-- 年度選單 -->
      <div class="gap-2 flex flex-col">
        <label class="font-semibold text-[var(--primary-color)] text-[14px]">年度</label>
        <select
          id="searchYear"
          v-model="yearSelect"
          class="px-[15px] py-[12px] border-2 border-[var(--border-color)] rounded-lg text-sm transition-[var(--transition)] bg-[var(--card-background)] focus:outline-none focus:border-[var(--primary-light)] focus:shadow-[0_0_0_3px_rgba(66,165,245,0.1)]"
        >
          <option v-for="(item, idx) in years" :key="item + '_' + idx">{{ item }}</option>
        </select>
      </div>
      <!-- 場域選單 -->
      <div class="gap-2 flex flex-col">
        <label class="font-semibold text-[var(--primary-color)] text-[14px]">場域名稱</label>
        <select
          id="searchYear"
          v-model="orgSelect"
          class="px-[15px] py-[12px] border-2 border-[var(--border-color)] rounded-lg text-sm transition-[var(--transition)] bg-[var(--card-background)] focus:outline-none focus:border-[var(--primary-light)] focus:shadow-[0_0_0_3px_rgba(66,165,245,0.1)]"
        >
          <option v-for="(item, idx) in orgList" :key="item.orgCode + '_' + idx" :value="item.orgCode">{{ item.orgName }}</option>
        </select>
      </div>
      <div class="flex gap-2.5 items-end">
        <SearchBtn @click="sendSearchParam(yearSelect, orgSelect, typeSelect)" />
        <ResetBtn @click="resetSearchParams" />
      </div>
    </div>
  </div>
  <div class="bg-[linear-gradient(to_right,rgba(25,118,210,0.03),rgba(66,165,245,0.03))] p-5 mb-[30px] border border-[var(--border-color)]">
    <div class="flex gap-3 flex-wrap justify-center">
      <button
        v-for="(item, idx) in typeList"
        :key="item.typeCode + '_' + idx"
        class="type-btn"
        :class="typeSelect === item.typeCode ? getActiveClass(item.typeCode) : ''"
        @click="updateTypeValue(item)"
      >
        {{ item.typeName }}
      </button>
    </div>
  </div>
</template>
