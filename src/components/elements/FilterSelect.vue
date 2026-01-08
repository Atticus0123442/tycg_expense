<script setup>
defineProps({
  labelName: { type: String },
  optionList: { type: Array }
});

const model = defineModel({ type: String });
</script>
<template>
  <div class="gap-2 flex flex-col">
    <label class="font-semibold text-[var(--primary-color)] text-[14px]">{{ labelName }}</label>
    <select
      id="searchYear"
      v-model="model"
      class="px-[15px] py-[12px] border-2 border-[var(--border-color)] rounded-lg text-sm transition-[var(--transition)] bg-[var(--card-background)] focus:outline-none focus:border-[var(--primary-light)] focus:shadow-[0_0_0_3px_rgba(66,165,245,0.1)]"
    >
      <option v-for="(item, idx) in optionList" :key="item + '_' + idx">{{ item }}</option>
    </select>
  </div>
</template>
