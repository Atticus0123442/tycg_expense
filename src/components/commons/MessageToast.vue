<script setup>
import { useShowTips } from '../../store/base';
import { storeToRefs } from 'pinia';
// defineProps({
//   message: {
//     type: String,
//     default: ''
//   },
//   showToast: {
//     type: Boolean,
//     default: false
//   }
// });

const tipsStore = useShowTips();

const { showFlag, msgText } = storeToRefs(tipsStore);

const basicToast =
  'fixed bottom-[20px] right-[20px] bg-[var(--primary-color)] text-white py-4 px-6 rounded-lg shadow-[var(--shadow-lg)] flex items-center gap-3 transition-transform duration-300 ease-out z-[1001]';
const toastHide = 'translate-x-[400px]';
const toastShow = 'translate-x-0';

function showToastTransition(showFlag) {
  if (showFlag) return `${basicToast} ${toastShow}`;
  return `${basicToast} ${toastHide}`;
}
</script>
<template>
  <div :class="showToastTransition(showFlag)">
    <i></i>
    <div class="toast-message" id="toastMessage">{{ msgText }}</div>
  </div>
</template>
