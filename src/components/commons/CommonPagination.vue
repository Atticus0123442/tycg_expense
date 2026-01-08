<script setup>
import { computed } from 'vue';

const props = defineProps({
  pageData: { type: Object, required: true }
});

let emit = defineEmits(['getPage']);
function pageSelect(page) {
  if (page <= 0 || page === props.pageData.currentPage || page > totalPage.value) return;
  emit('getPage', page);
}

// 總頁數
const totalPage = computed(() => {
  return Math.ceil(props.pageData.totalItem / props.pageData.itemPerPage);
});

// 開始頁面
const startPage = computed(() => {
  return Math.max(1, props.pageData.currentPage - 2);
});

// 結束頁面
const endPage = computed(() => {
  return Math.min(totalPage.value, props.pageData.currentPage + 2);
});

// 欲呈現的連續頁數按鈕
const expressPageArray = computed(() => {
  let pageArray = [];
  for (let i = startPage.value; i <= endPage.value; i++) {
    pageArray.push(i);
  }
  return pageArray;
});

// 當前頁面資料開始筆數
const currentItemNumStart = computed(() => {
  const exPage = props.pageData.currentPage - 1;
  if (exPage < 0) exPage = 1;
  return exPage * props.pageData.itemPerPage + 1;
});

// 當前頁面資料結束筆數
const currentItemNumEnd = computed(() => {
  if (props.pageData.currentPage === totalPage.value) return props.pageData.totalItem;
  return currentItemNumStart.value + props.pageData.itemPerPage - 1;
});
</script>
<template>
  <div v-if="totalPage > 1" class="flex justify-center items-center gap-2.5 mt-5 py-5">
    <div class="text-[var(--text-secondary)] text-sm mr-5">
      顯示 {{ currentItemNumStart }} - {{ currentItemNumEnd }} 筆，共 {{ props.pageData.totalItem }} 筆
    </div>
    <button class="pagination-button" @click="pageSelect(1)">««</button>
    <button class="pagination-button" @click="pageSelect(pageData.currentPage - 1)">‹</button>
    <div class="flex gap-1.25">
      <button
        v-if="startPage > 1"
        :class="pageData.currentPage === 1 ? 'pagination-button active' : 'pagination-button'"
        @click="pageSelect(1)"
      >
        1
      </button>
      <span v-if="startPage > 2" class="py-0 px-[5px]">...</span>
      <button
        v-for="(page, idx) in expressPageArray"
        :key="`${page}_${idx}`"
        :class="page === props.pageData.currentPage ? 'pagination-button active' : 'pagination-button'"
        @click="pageSelect(page)"
      >
        {{ page }}
      </button>
      <span v-if="endPage < totalPage - 1" class="py-0 px-[5px]">...</span>
      <button
        v-if="endPage < totalPage"
        :class="pageData.currentPage === totalPage ? 'pagination-button active' : 'pagination-button'"
        @click="pageSelect(totalPage)"
      >
        {{ totalPage }}
      </button>
    </div>
    <button class="pagination-button" @click="pageSelect(pageData.currentPage + 1)">›</button>
    <button class="pagination-button" @click="pageSelect(totalPage)">»»</button>
  </div>
</template>
