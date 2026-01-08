<script setup>
import EditBtn from '../../elements/EditBtn.vue';

defineProps({
  tableList: {
    type: Array,
    default: () => []
  },
  pageInfo: {
    type: Object,
    default: () => {}
  }
});

function getTypeBadgeClass(typeCode) {
  return `type-badge ${typeCode}`;
}

// Execution rate related style
const executionRateClassArray = [
  {
    type: 'over',
    exeRateClassCode: 'over',
    exeRateIconClassCode: 'fa-solid fa-triangle-exclamation'
  },
  {
    type: 'high',
    exeRateClassCode: 'high',
    exeRateIconClassCode: 'fa-solid fa-circle-check'
  },
  {
    type: 'medium',
    exeRateClassCode: 'medium',
    exeRateIconClassCode: 'fa-solid fa-circle-exclamation'
  },
  {
    type: 'low',
    exeRateClassCode: 'low',
    exeRateIconClassCode: 'fa-solid fa-circle-xmark'
  }
];

function getExecutionRateClass(executionRate) {
  const classObj = getExecutionClassObj(executionRate);
  return `execution-rate ${classObj['exeRateClassCode']}`;
}

function getExecutionRateIcon(executionRate) {
  const classObj = getExecutionClassObj(executionRate);
  return classObj['exeRateIconClassCode'];
}

function getExecutionClassObj(executionRate) {
  const exeRate = parseFloat(executionRate);
  if (exeRate >= 100) return executionRateClassArray.find((item) => item.type === 'over');
  if (exeRate >= 80) return executionRateClassArray.find((item) => item.type === 'high');
  if (exeRate >= 50) return executionRateClassArray.find((item) => item.type === 'medium');
  return executionRateClassArray.find((item) => item.type === 'low');
}

// Go to another list page
// function goToTargetPage(page) {
//   // emit pageNo to ExpenseArrangement.vue component
//   console.log(page);
// }

// Go to edit page
function toEditPage(orgCode, year) {
  console.log(orgCode + year);
  // 跳轉至詳細資料頁面
  return '';
}
</script>
<template>
  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th>場域</th>
          <th>類型</th>
          <th>年度</th>
          <th>預算總金額</th>
          <th>契約總金額</th>
          <th>累積支出</th>
          <th>累積執行率</th>
          <th style="text-align: center;">操作</th>
        </tr>
      </thead>
      <tbody id="summaryTableBody">
        <tr v-for="(item, idx) in tableList" :key="`${idx}_${item}`">
          <td class="font-semibold text-[var(--primary-dark)]">{{ item.orgName }}</td>
          <td>
            <span :class="getTypeBadgeClass(item.expenseType.toLowerCase())">{{ item.expenseType }}</span>
          </td>
          <td class="text-[var(--text-secondary)]">{{ item.year }}</td>
          <td class="text-[var(--text-secondary)]">{{ item.budgetTotal }}</td>
          <td class="text-[var(--text-secondary)]">{{ item.accountTotal }}</td>
          <td class="text-[var(--text-secondary)]">{{ item.accExpense }}</td>
          <td class="text-[var(--text-secondary)]">
            <span v-if="item.accExecuteRate != '-'" :class="getExecutionRateClass(item.accExecuteRate)">
              <font-awesome-icon :icon="getExecutionRateIcon(item.accExecuteRate)" class="text-[14px]" />
              {{ item.accExecuteRate }}
            </span>
            <span v-else>{{ item.accExecuteRate }}</span>
          </td>
          <td class="align-center">
            <div class="flex gap-2 justify-center">
              <EditBtn @click="toEditPage(item.orgCode, item.year)" />
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
