<script setup>
import typeCSSControlls from '../../assets/js/utils';
import { useShowTips } from '../../store/base';

defineProps({
  typeList: { type: Array, default: () => [] },
  modelValue: { type: String, default: '' }
});

let emit = defineEmits(['update:modelValue']);
const tipsStore = useShowTips();
const { showToast } = tipsStore;

function updateTypeValue(typeItem) {
  // toast 顯示 效果
  showToast(`已篩選 : ${typeItem.typeName}`, 2000);
  // 參數 emmit
  emit('update:modelValue', typeItem.typeCode);
}

function getActiveClass(typeCode) {
  if (typeCode === 'all') return typeCSSControlls['active'];
  return typeCSSControlls[`${typeCode}`.toLowerCase() + 'Active'];
}
</script>
<template>
  <div class="flex gap-3 flex-wrap justify-center">
    <button
      v-for="(item, idx) in typeList"
      :key="item + '_' + idx"
      class="type-btn"
      :class="modelValue === item.typeCode ? getActiveClass(item.typeCode) : ''"
      @click="updateTypeValue(item)"
    >
      {{ item.typeName }}
    </button>
  </div>
</template>
