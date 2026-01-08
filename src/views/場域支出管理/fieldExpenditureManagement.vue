<template>
  <div class="container">
    <div class="header">
      <div class="header-content">
        <div>
          <h1>
            <i class="fas fa-building"></i>
            場域支出管理
          </h1>
          <p>{{ headerSubtitle }}</p>
        </div>
      </div>
    </div>

    <div v-if="currentView === 'main'" class="content">
      
      <div class="filter-section">
        <div class="filter-title">
          <i class="fas fa-search filter-icon"></i>
          搜尋條件
        </div>
        <div class="filter-grid">
          <div class="filter-field">
            <label class="filter-label">年度</label>
            <select v-model="searchFilters.year" class="filter-select">
              <option value="">全部年度</option>
              <option v-for="year in availableYears" :key="year" :value="year">{{ year }}年</option>
            </select>
          </div>
          <div class="filter-field">
            <label class="filter-label">場域名稱</label>
            <select v-model="searchFilters.venue" class="filter-select">
              <option value="">全選</option>
              <option v-for="venue in availableVenues" :key="venue" :value="venue">{{ venue }}</option>
            </select>
          </div>
          <div class="filter-buttons">
            <button class="btn-search" @click="applyFilters">
              <i class="fas fa-search"></i> 搜尋
            </button>
            <button class="btn-reset" @click="resetFilters">
              <i class="fas fa-redo"></i> 重置
            </button>
          </div>
        </div>
      </div>

      <div class="type-filter-section">
        <div class="type-buttons">
          <button 
            v-for="type in ['', 'BOT', 'ROT', 'OT', 'OTR', 'OTPIP']" 
            :key="type"
            class="type-btn"
            :class="[type ? type.toLowerCase() : '', { active: searchFilters.type === type }]"
            @click="filterByType(type)"
          >
            {{ type || '全部類型' }}
          </button>
        </div>
      </div>

      <div v-if="paginatedData.length > 0" class="table-container">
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
          <tbody>
            <tr v-for="(group, index) in paginatedData" :key="index">
              <td class="venue-name">{{ group.venue }}</td>
              <td><span class="type-badge" :class="group.type.toLowerCase()">{{ group.type }}</span></td>
              <td class="readonly-text">{{ group.year }}年</td>
              <td class="readonly-text">{{ group.yearlyBudgetTotal > 0 ? formatNumber(group.yearlyBudgetTotal) : '-' }}</td>
              <td class="readonly-text">{{ group.yearlyContractTotal > 0 ? formatNumber(group.yearlyContractTotal) : '-' }}</td>
              <td class="readonly-text">{{ group.yearlyTotal > 0 ? formatNumber(group.yearlyTotal) : '-' }}</td>
              <td>
                <span class="execution-rate" :class="getExecutionRateClass(group.executionRate)">
                  <i class="fas execution-rate-icon" :class="getExecutionRateIcon(group.executionRate)"></i>
                  {{ group.executionRate }}%
                </span>
              </td>
              <td class="action-cell">
                <div class="action-buttons">
                  <button class="btn-edit" @click="showYearView(group)">
                    <i class="fas fa-edit"></i> 編輯
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="no-results">
        <div class="no-results-icon">🔍</div>
        <div class="no-results-text">找不到符合條件的資料</div>
        <div class="no-results-subtext">請調整搜尋條件後再試一次</div>
      </div>

      <div v-if="totalPages > 1" class="pagination">
        <div class="pagination-info">
          顯示 {{ (currentPage - 1) * itemsPerPage + 1 }} - {{ Math.min(currentPage * itemsPerPage, filteredData.length) }} 筆，共 {{ filteredData.length }} 筆
        </div>
        <button class="pagination-button" :disabled="currentPage === 1" @click="currentPage = 1">««</button>
        <button class="pagination-button" :disabled="currentPage === 1" @click="currentPage--">‹</button>
        <div class="page-numbers">
           <button v-for="page in visiblePages" :key="String(page)" 
                   class="pagination-button" 
                   :class="{ active: page === currentPage, disabled: page === '...' }"
                   @click="page !== '...' && (currentPage = Number(page))">
             {{ page }}
           </button>
        </div>
        <button class="pagination-button" :disabled="currentPage === totalPages" @click="currentPage++">›</button>
        <button class="pagination-button" :disabled="currentPage === totalPages" @click="currentPage = totalPages">»»</button>
      </div>
    </div>

    <div v-if="currentView === 'year' && currentGroup" class="content year-view active">
      <div class="year-header">
        <div class="year-title">
          <h2>{{ currentGroup.venue }} - {{ currentGroup.year }}年</h2>
          <span class="type-badge" :class="currentGroup.type.toLowerCase()">{{ currentGroup.type }}</span>
        </div>
        <div class="year-actions">
          <button class="btn btn-secondary" @click="backToMain">
            <i class="fas fa-arrow-left"></i> 返回列表
          </button>
        </div>
      </div>

      <div class="year-summary">
        <div class="summary-card">
          <div class="summary-label">年度預算總額</div>
          <div class="summary-value">{{ formatNumber(currentGroup.yearlyBudgetTotal) }}</div>
        </div>
        <div class="summary-card">
          <div class="summary-label">年度契約總額</div>
          <div class="summary-value">{{ formatNumber(currentGroup.yearlyContractTotal) }}</div>
        </div>
        <div class="summary-card">
          <div class="summary-label">年度支出總額</div>
          <div class="summary-value">{{ formatNumber(currentGroup.yearlyTotal) }}</div>
        </div>
        <div class="summary-card">
          <div class="summary-label">預算執行率</div>
          <div class="summary-value">{{ calculateRate(currentGroup.yearlyTotal, currentGroup.yearlyBudgetTotal) }}%</div>
        </div>
        <div class="summary-card">
          <div class="summary-label">契約執行率</div>
          <div class="summary-value">{{ calculateRate(currentGroup.yearlyTotal, currentGroup.yearlyContractTotal) }}%</div>
        </div>
        <div v-if="!['ROT', 'OTPIP'].includes(currentGroup.type)" class="summary-card">
          <div class="summary-label">年度請領執行率</div>
          <div class="summary-value">{{ calculateRate(currentGroup.totalRequestAmount, currentGroup.budgetData?.central) }}%</div>
        </div>
      </div>

      <div class="year-nav-tabs">
        <button class="year-nav-tab" :class="{ active: currentYearTab === 'expense' }" @click="currentYearTab = 'expense'">
          <i class="fas fa-file-invoice"></i> 支出
        </button>
        <button class="year-nav-tab" :class="{ active: currentYearTab === 'request' }" @click="currentYearTab = 'request'">
          <i class="fas fa-hand-holding-usd"></i> 請領
        </button>
      </div>

      <div v-if="currentYearTab === 'expense'" class="table-container">
        <table>
          <thead>
            <tr>
              <th>月份</th>
              <th>預算金額</th>
              <th>契約金額</th>
              <th>支出金額</th>
              <th>預算月執行率</th>
              <th>契約月執行率</th>
              <th style="text-align: center;">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="expense in currentYearExpenses" :key="expense.month">
              <td>{{ expense.month }}月</td>
              <td class="readonly-text">{{ formatNumber(monthlyBudgetTotal) }}</td>
              <td class="readonly-text">{{ formatNumber(monthlyContractTotal) }}</td>
              <td class="readonly-text">{{ formatNumber(expense.expenseTotal) }}</td>
              <td>
                <span class="execution-rate" :class="getExecutionRateClass(calculateRate(expense.expenseTotal, monthlyBudgetTotal))">
                  <i class="fas execution-rate-icon" :class="getExecutionRateIcon(calculateRate(expense.expenseTotal, monthlyBudgetTotal))"></i>
                  {{ calculateRate(expense.expenseTotal, monthlyBudgetTotal) }}%
                </span>
              </td>
              <td>
                 <span class="execution-rate" :class="getExecutionRateClass(calculateRate(expense.expenseTotal, monthlyContractTotal))">
                  <i class="fas execution-rate-icon" :class="getExecutionRateIcon(calculateRate(expense.expenseTotal, monthlyContractTotal))"></i>
                  {{ calculateRate(expense.expenseTotal, monthlyContractTotal) }}%
                </span>
              </td>
              <td class="action-cell">
                <div class="action-buttons">
                  <button class="btn-edit" @click="showDetailView(expense, true)">
                    <i class="fas fa-edit"></i> 編輯
                  </button>
                  <button class="btn-edit view-mode" @click="showDetailView(expense, false)">
                    <i class="fas fa-eye"></i> 檢視
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="currentYearTab === 'request'" class="table-container">
        <div class="request-table-header">
           <h3>請領資料</h3>
           <button class="btn-add" @click="openRequestModal(null)">
             <i class="fas fa-plus"></i> 新增
           </button>
        </div>
        <div v-if="currentYearRequests.length === 0" class="empty-state">
           <div class="empty-state-icon"><i class="fas fa-inbox"></i></div>
           <div class="empty-state-text">暫無請領資料</div>
           <div class="empty-state-subtext">請點擊「新增」按鈕來創建請領資料</div>
        </div>
        <table v-else>
          <thead>
            <tr>
              <th>月份</th>
              <th>中央補助金額</th>
              <th>請領金額</th>
              <th>請領執行率</th>
              <th style="text-align: center;">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="req in currentYearRequests" :key="req.month">
              <template v-if="req.isNoRequest">
                <td>{{ req.month }}月</td>
                <td class="readonly-text">{{ formatNumber(monthlyCentralBudget) }}</td>
                <td class="readonly-text">-</td>
                <td><span class="execution-rate no-request"><i class="fas fa-ban execution-rate-icon"></i> 本月無須請領</span></td>
              </template>
              <template v-else>
                <td>{{ req.month }}月</td>
                <td class="readonly-text">{{ formatNumber(monthlyCentralBudget) }}</td>
                <td class="readonly-text">{{ formatNumber(req.requestTotal) }}</td>
                <td>
                  <span class="execution-rate" :class="getExecutionRateClass(calculateRate(req.requestTotal, monthlyCentralBudget))">
                    <i class="fas execution-rate-icon" :class="getExecutionRateIcon(calculateRate(req.requestTotal, monthlyCentralBudget))"></i>
                    {{ calculateRate(req.requestTotal, monthlyCentralBudget) }}%
                  </span>
                </td>
              </template>
              <td class="action-cell">
                <div class="action-buttons">
                  <button v-if="!req.isNoRequest" class="btn-edit" @click="openRequestModal(req)">
                    <i class="fas fa-edit"></i> 編輯
                  </button>
                  <button class="btn-delete" @click="confirmDeleteRequest(req)">
                    <i class="fas fa-trash"></i> 刪除
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="year-actions-bottom">
        <button class="btn btn-secondary" @click="backToMain">
          <i class="fas fa-arrow-left"></i> 返回列表
        </button>
      </div>
    </div>

    <div v-if="currentView === 'detail' && currentDetail" class="content detail-view active">
      <div class="detail-header">
        <div class="detail-title">
          <h2>{{ currentDetail.venue }} - {{ currentDetail.year }}年{{ currentDetail.month }}月</h2>
          <span class="type-badge" :class="currentDetail.type.toLowerCase()">{{ currentDetail.type }}</span>
          <span class="mode-badge" :class="isEditMode ? 'edit' : 'view'">{{ isEditMode ? '編輯模式' : '檢視模式' }}</span>
        </div>
      </div>

      <div class="form-section">
        <div class="form-section-title"><i class="fas fa-info-circle"></i> 基本資料</div>
        <div class="form-grid">
          <div class="form-field">
            <label class="form-label">場域</label>
            <input type="text" class="form-input" :value="currentDetail.venue" readonly>
          </div>
           <div class="form-field">
            <label class="form-label">年度</label>
            <input type="text" class="form-input" :value="String(currentDetail.year)" readonly>
          </div>
           <div class="form-field">
            <label class="form-label">月份</label>
            <input type="text" class="form-input" :value="currentDetail.month + '月'" readonly>
          </div>
        </div>
      </div>

      <div class="form-section">
        <div class="form-section-title"><i class="fas fa-list-alt"></i> 支出明細項目</div>
        
        <div v-if="currentDetail.type === 'BOT'">
          <div v-for="(category, cIdx) in (currentDetail.expenseItems as VenueTemplateItem[])" :key="cIdx" class="expense-category">
            <div class="category-title"><i class="fas fa-folder"></i> {{ category.category }}</div>
            <div class="expense-grid">
              <div v-for="(item, iIdx) in category.items" :key="iIdx" class="expense-item">
                 <div class="expense-label">{{ item }}</div>
                 <div class="expense-input-group">
                   <input 
                     type="text" 
                     class="expense-input" 
                     :value="formatNumber(currentDetail.details[getFlatIndex(cIdx, iIdx)])"
                     :readonly="!isEditMode"
                     @input="handleDetailInput($event, getFlatIndex(cIdx, iIdx))"
                   >
                 </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="expense-grid">
           <div v-for="(item, idx) in currentDetail.expenseItems" :key="idx" class="expense-item">
             <div class="expense-label">
               {{ item }}
               <span v-if="isComputedField(currentDetail, idx)" style="color: var(--text-light); font-size: 13px;">(自動計算)</span>
             </div>
             <div class="expense-input-group">
                <input 
                   type="text" 
                   class="expense-input"
                   :value="formatNumber(currentDetail.details[idx])"
                   :readonly="!isEditMode || isComputedField(currentDetail, idx)"
                   @input="handleDetailInput($event, idx)"
                >
             </div>
           </div>
        </div>

        <div class="detail-total">
          <span class="detail-total-label">支出總金額</span>
          <span class="detail-total-amount">{{ formatNumber(currentDetail.expenseTotal) }}</span>
        </div>
      </div>

      <div class="document-section">
         <div class="form-section-title"><i class="fas fa-file-alt"></i> 來返公文資訊</div>
         <div class="document-item">
            <div class="document-label">請款來函 (日期/文號)</div>
            <div class="document-inputs">
               <div class="document-input-group">
                 <label class="document-input-label">日期</label>
                 <input type="date" class="document-input document-date" v-model="currentDetail.documentData.requestDate" :readonly="!isEditMode">
               </div>
               <div class="document-input-group">
                 <label class="document-input-label">文號</label>
                 <input type="text" class="document-input document-number" v-model="currentDetail.documentData.requestNumber" :readonly="!isEditMode">
               </div>
            </div>
         </div>
         <div class="document-item">
            <div class="document-label">核備函文 (日期/文號)</div>
            <div class="document-inputs">
               <div class="document-input-group">
                 <label class="document-input-label">日期</label>
                 <input type="date" class="document-input document-date" v-model="currentDetail.documentData.approvalDate" :readonly="!isEditMode">
               </div>
               <div class="document-input-group">
                 <label class="document-input-label">文號</label>
                 <input type="text" class="document-input document-number" v-model="currentDetail.documentData.approvalNumber" :readonly="!isEditMode">
               </div>
            </div>
         </div>
      </div>

      <div class="actions">
        <button class="btn btn-secondary" @click="cancelEdit">
          <i class="fas fa-times"></i> {{ isEditMode ? '取消' : '返回' }}
        </button>
        <button v-if="isEditMode" class="btn btn-primary" @click="saveData">
          <i class="fas fa-save"></i> 儲存
        </button>
      </div>
    </div>

    <div class="modal-overlay" :class="{ active: showRequestModal }">
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">
            <i class="fas fa-hand-holding-usd"></i>
            {{ editingRequest ? '編輯請領資料' : '新增請領資料' }}
          </div>
          <button class="modal-close" @click="closeRequestModal"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="modal-section">
             <div class="modal-section-title"><i class="fas fa-calendar-alt"></i> 基本資料</div>
             <div class="form-grid">
               <div class="form-field">
                 <label class="form-label">月份</label>
                 <select v-model="requestForm.month" class="form-input" :disabled="!!editingRequest">
                   <option value="">請選擇月份</option>
                   <option v-for="m in 12" :key="m" :value="m">{{ m }}月</option>
                 </select>
               </div>
               <div class="form-field">
                 <label class="form-label">請領金額</label>
                 <input type="text" class="form-input" 
                        v-model="requestForm.amount"
                        @input="formatRequestAmount"
                        placeholder="請輸入金額"
                        :disabled="requestForm.isNoRequest">
               </div>
             </div>
          </div>
          <div class="modal-section">
             <div class="modal-section-title"><i class="fas fa-file-alt"></i> 來返公文資料</div>
             <div class="form-grid">
                <div class="form-field">
                  <label class="form-label">請款來函日期</label>
                  <input type="date" class="form-input" v-model="requestForm.requestDate">
                </div>
                 <div class="form-field">
                  <label class="form-label">請款來函文號</label>
                  <input type="text" class="form-input" v-model="requestForm.requestNumber">
                </div>
                 <div class="form-field">
                  <label class="form-label">核備函文日期</label>
                  <input type="date" class="form-input" v-model="requestForm.approvalDate">
                </div>
                 <div class="form-field">
                  <label class="form-label">核備函文文號</label>
                  <input type="text" class="form-input" v-model="requestForm.approvalNumber">
                </div>
             </div>
          </div>
          <div class="modal-actions">
            <button class="btn btn-secondary" @click="closeRequestModal">取消</button>
            <button class="btn btn-primary" @click="saveRequest">儲存</button>
            <button class="btn-no-request" 
                    :disabled="!requestForm.month" 
                    @click="setNoRequest">
              <i class="fas fa-ban"></i> 本月無須請領
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="confirm-dialog" :class="{ active: showConfirmDialog }">
       <div class="confirm-content">
          <div class="confirm-icon"><i class="fas fa-exclamation-triangle"></i></div>
          <div class="confirm-title">確認刪除</div>
          <div class="confirm-message">確定要刪除這筆請領資料嗎？此操作無法復原。</div>
          <div class="confirm-actions">
             <button class="btn btn-secondary" @click="showConfirmDialog = false">取消</button>
             <button class="btn btn-danger" @click="deleteRequest">確認刪除</button>
          </div>
       </div>
    </div>

    <div class="loader" :class="{ active: isLoading }"><div class="loader-spinner"></div></div>
    
    <div class="toast" :class="{ show: toast.show }">
      <i class="fas fa-check-circle toast-icon"></i>
      <div class="toast-message">{{ toast.message }}</div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';

// --- Type Definitions (TypeScript 介面定義) ---

// 定義場域模板中的項目結構
interface VenueTemplateItem {
  category: string;
  items: string[];
}

// 場域基本設定
interface VenueTemplate {
  name: string;
  type: string;
  // expenseItems 可以是單純字串陣列 (OT/ROT) 或巢狀結構 (BOT)
  expenseItems: (string | VenueTemplateItem)[];
  computedFields?: Record<number, number[]>; // 自動計算欄位的邏輯索引
}

// 預算資料
interface BudgetData {
  central: number;
  local: number;
}

// 契約資料
interface ContractData {
  total: number;
  plan3?: number;
  contractAmount?: number;
}

// 公文資料
interface DocumentData {
  requestDate: string;
  requestNumber: string;
  approvalDate: string;
  approvalNumber: string;
}

// 核心資料結構: 單一月度支出紀錄
interface ExpenseRecord {
  venue: string;
  type: string;
  year: number;
  month: number;
  expenseTotal: number;
  requestTotal: number;
  details: Record<number, number>; // 項目索引 -> 金額
  expenseItems: (string | VenueTemplateItem)[];
  computedFields?: Record<number, number[]>;
  documentData: DocumentData;
  budgetData: BudgetData;
  contractData: ContractData;
  isNoRequest: boolean;
}

// 統計後的年度資料群組
interface GroupedExpense extends Omit<ExpenseRecord, 'month' | 'expenseTotal' | 'requestTotal' | 'details'> {
  yearlyTotal: number;
  yearlyBudgetTotal: number;
  yearlyContractTotal: number;
  totalRequestAmount: number;
  executionRate: number;
}

// 搜尋篩選條件
interface SearchFilters {
  year: number | '';
  venue: string;
  type: string;
}

// 請領表單資料
interface RequestForm {
  month: number | '';
  amount: string | number;
  requestDate: string;
  requestNumber: string;
  approvalDate: string;
  approvalNumber: string;
  isNoRequest: boolean;
}

// --- 資料設定 (Templates) ---
const venueTemplates: VenueTemplate[] = [
  { name: '龜山', type: 'ROT', expenseItems: ['1、事業用戶使用費', '2、營運費'] },
  { name: '桃園北區', type: 'BOT', expenseItems: [{ category: '政府應辦事項', items: ['1、管線遷移費', '2、道路挖掘相關費用', '3、其他(土地償金…)'] }, { category: '污水處理費(含稅)', items: ['1、建設費攤提(未含物調)', '2、營運費(未含物調)', '3、物調款'] }] },
  { name: '中壢', type: 'BOT', expenseItems: [{ category: '政府應辦事項', items: ['1、管線遷移費', '2、道路挖掘相關費用', '3、其他(土地償金…)'] }, { category: '污水處理費(含稅)', items: ['1、建設費攤提(未含物調)', '2、營運費(未含物調)', '3、物調款'] }] },
  { name: '埔頂', type: 'BOT', expenseItems: [{ category: '政府應辦事項', items: ['1、管線遷移費', '2、道路挖掘相關費用', '3、其他(土地償金…)'] }, { category: '污水處理費(含稅)', items: ['1、建設費攤提(未含物調)', '2、營運費(未含物調)', '3、物調款'] }] },
  { name: '大溪', type: 'OT', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '復興', type: 'OT', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '三民', type: 'OT', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '石門', type: 'OT', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '文青水園', type: 'OT', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '楊梅', type: 'OT', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '月眉濕地', type: 'OTR', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '員樹林礫間', type: 'OTR', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '朝陽礫間', type: 'OTR', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '羅浮', type: 'OTR', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '義盛', type: 'OTR', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '百吉', type: 'OTR', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '順時埔', type: 'OTR', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '南崁溪礫間', type: 'OTR', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '水汴頭礫間', type: 'OTR', expenseItems: ['1、固定費', '2、變動費用(實支實付)', '2.1、水費', '2.2、電費', '2.3、污泥處理費', '3、契約變更', '4、設備更新'], computedFields: { 1: [2, 3, 4] } },
  { name: '公辦(管線)', type: 'OTPIP', expenseItems: ['1、巡檢作業費', '2、搶修工程費'] }
];

// --- 狀態變數 (Reactive State) ---
const expenses = ref<ExpenseRecord[]>([]); // 所有支出資料
const currentView = ref<'main' | 'year' | 'detail'>('main'); // 當前視圖
const searchFilters = reactive<SearchFilters>({ year: '', venue: '', type: '' }); // 搜尋條件
const currentPage = ref(1); // 當前頁碼
const itemsPerPage = 15; // 每頁筆數
const isLoading = ref(false); // 載入狀態
const toast = reactive({ show: false, message: '' }); // 提示訊息狀態

// 視圖狀態控制
const currentGroup = ref<GroupedExpense | null>(null); // 當前選中的年度資料 (Year View)
const currentYearTab = ref<'expense' | 'request'>('expense'); // 年度視圖的 Tab 狀態
const currentDetail = ref<ExpenseRecord | null>(null); // 當前選中的月度資料 (Detail View)
const isEditMode = ref(false); // 是否為編輯模式

// Modal 與 Dialog 狀態
const showRequestModal = ref(false);
const showConfirmDialog = ref(false);
const editingRequest = ref<ExpenseRecord | null>(null); // 正在編輯的請領項目
const itemToDelete = ref<ExpenseRecord | null>(null); // 準備刪除的項目

// 請領表單資料
const requestForm = reactive<RequestForm>({
  month: '',
  amount: '',
  requestDate: '',
  requestNumber: '',
  approvalDate: '',
  approvalNumber: '',
  isNoRequest: false
});

// --- Computed Properties (計算屬性) ---

// 根據視圖動態生成 Header 副標題
const headerSubtitle = computed(() => {
  if (currentView.value === 'main') return '管理各場域支出明細 - 點擊「編輯」查看年度資料';
  if (currentView.value === 'year') return `${currentGroup.value?.venue} ${currentGroup.value?.year}年 - 月度清單管理`;
  if (currentView.value === 'detail') return `${currentDetail.value?.venue} ${currentDetail.value?.year}年${currentDetail.value?.month}月 - ${isEditMode.value ? '編輯模式' : '檢視模式'}`;
  return '';
});

// 計算所有可用年份與場域，用於下拉選單
const availableYears = computed(() => [...new Set(expenses.value.map(e => e.year))].sort((a, b) => b - a));
const availableVenues = computed(() => [...new Set(venueTemplates.map(v => v.name))].sort());

// [Main View] 將原始的月度資料分組為年度資料
const groupedData = computed<GroupedExpense[]>(() => {
  const map = new Map<string, GroupedExpense>();
  
  expenses.value.forEach(e => {
    const key = `${e.venue}-${e.year}`;
    if (!map.has(key)) {
      map.set(key, {
        venue: e.venue,
        year: e.year,
        type: e.type,
        yearlyTotal: 0,
        yearlyBudgetTotal: e.budgetData ? (e.budgetData.central + e.budgetData.local) : 0,
        yearlyContractTotal: getContractTotal(e),
        budgetData: e.budgetData,
        contractData: e.contractData,
        expenseItems: e.expenseItems,
        documentData: e.documentData,
        totalRequestAmount: 0,
        executionRate: 0,
        isNoRequest: false
      });
    }
    const group = map.get(key)!;
    group.yearlyTotal += e.expenseTotal;
    group.totalRequestAmount += (e.requestTotal || 0);
  });
  
  // 計算執行率並轉回陣列
  return Array.from(map.values()).map(g => ({
    ...g,
    executionRate: calculateRate(g.yearlyTotal, g.yearlyBudgetTotal)
  }));
});

// [Main View] 根據搜尋條件過濾資料
const filteredData = computed(() => {
  return groupedData.value.filter(g => {
    if (searchFilters.year && g.year != searchFilters.year) return false;
    if (searchFilters.venue && g.venue != searchFilters.venue) return false;
    if (searchFilters.type && g.type != searchFilters.type) return false;
    return true;
  }).sort((a, b) => b.year - a.year); // 預設依年份排序
});

// [Main View] 分頁後的資料
const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return filteredData.value.slice(start, start + itemsPerPage);
});

// 分頁邏輯
const totalPages = computed(() => Math.ceil(filteredData.value.length / itemsPerPage));
const visiblePages = computed(() => {
  const total = totalPages.value;
  const current = currentPage.value;
  const delta = 2;
  const range: (number | string)[] = [];
  for (let i = Math.max(2, current - delta); i <= Math.min(total - 1, current + delta); i++) range.push(i);
  if (current - delta > 2) range.unshift('...');
  if (current + delta < total - 1) range.push('...');
  range.unshift(1);
  if (total > 1) range.push(total);
  return range;
});

// [Year View] 當前年度的月度支出資料
const currentYearExpenses = computed(() => {
  if (!currentGroup.value) return [];
  return expenses.value.filter(e => e.venue === currentGroup.value!.venue && e.year === currentGroup.value!.year)
    .sort((a, b) => a.month - b.month);
});

// [Year View] 當前年度的請領資料 (過濾出有請領或標記無須請領的)
const currentYearRequests = computed(() => {
  if (!currentGroup.value) return [];
  return currentYearExpenses.value.filter(e => e.requestTotal > 0 || e.isNoRequest);
});

// [Year View] 計算平均月度預算與契約金額
const monthlyBudgetTotal = computed(() => (currentGroup.value?.yearlyBudgetTotal || 0) / 12);
const monthlyContractTotal = computed(() => (currentGroup.value?.yearlyContractTotal || 0) / 12);
const monthlyCentralBudget = computed(() => ((currentGroup.value?.budgetData?.central || 0) * 0.7) / 12); // 模擬中央補助 70%

// --- Methods (Helper Functions) ---

/**
 * 格式化數字 (加入千分位)
 */
function formatNumber(num: number | undefined): string {
  if (num === undefined || num === null || isNaN(num)) return '0';
  return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * 計算執行率 (分子/分母 * 100)
 */
function calculateRate(numerator: number, denominator: number | undefined): number {
  if (!denominator) return 0;
  return Math.min(100, Math.round((numerator / denominator) * 100));
}

/**
 * 根據資料類型取得契約總金額
 */
function getContractTotal(expense: ExpenseRecord | GroupedExpense): number {
  if (!expense.contractData) return 0;
  if (expense.type === 'BOT') return expense.contractData.plan3 || 0;
  if (expense.type === 'ROT') return expense.contractData.contractAmount || 0;
  return expense.contractData.total || 0;
}

/**
 * 根據執行率回傳對應的 CSS class
 */
function getExecutionRateClass(rate: number): string {
  if (rate >= 100) return 'over';
  if (rate >= 80) return 'high';
  if (rate >= 50) return 'medium';
  return 'low';
}

/**
 * 根據執行率回傳對應的 Icon class
 */
function getExecutionRateIcon(rate: number): string {
  if (rate >= 100) return 'fa-exclamation-triangle';
  if (rate >= 80) return 'fa-check-circle';
  if (rate >= 50) return 'fa-exclamation-circle';
  return 'fa-times-circle';
}

// --- 篩選與重置功能 ---

function filterByType(type: string) {
  searchFilters.type = type;
  currentPage.value = 1;
  showToast(`已篩選：${type || '全部類型'}`);
}

function applyFilters() {
  isLoading.value = true;
  setTimeout(() => {
    currentPage.value = 1;
    isLoading.value = false;
    showToast('搜尋完成');
  }, 500);
}

function resetFilters() {
  searchFilters.year = '';
  searchFilters.venue = '';
  searchFilters.type = '';
  currentPage.value = 1;
  showToast('已重置搜尋條件');
}

// --- 視圖導航功能 ---

function showYearView(group: GroupedExpense) {
  currentGroup.value = group;
  currentView.value = 'year';
  currentYearTab.value = 'expense';
}

function backToMain() {
  currentView.value = 'main';
}

/**
 * 進入明細視圖
 * @param expense 月度支出資料
 * @param editMode 是否為編輯模式
 */
function showDetailView(expense: ExpenseRecord, editMode: boolean) {
  // Deep copy for editing 防止直接修改原始資料
  currentDetail.value = JSON.parse(JSON.stringify(expense)); 
  
  // 確保 documentData 結構存在
  if (currentDetail.value && !currentDetail.value.documentData) {
    currentDetail.value.documentData = { requestDate: '', requestNumber: '', approvalDate: '', approvalNumber: '' };
  }
  
  isEditMode.value = editMode;
  currentView.value = 'detail';
}

function cancelEdit() {
  currentView.value = 'year';
}

// --- 支出明細邏輯 ---

/**
 * BOT 類型專用：計算嵌套結構的平面索引
 * 因為 details 是平面 Map，但 BOT 顯示是巢狀，需要此函數轉換
 */
function getFlatIndex(categoryIndex: number, itemIndex: number): number {
  if (!currentDetail.value) return 0;
  let count = 0;
  // 累加前幾個分類的項目數量
  for(let i = 0; i < categoryIndex; i++) {
     const item = currentDetail.value.expenseItems[i];
     if (typeof item !== 'string') {
        count += item.items.length;
     } else {
        count += 1;
     }
  }
  return count + itemIndex;
}

/**
 * 檢查是否為自動計算欄位 (如 OT 類型的總和欄位)
 */
function isComputedField(expense: ExpenseRecord, index: number): boolean {
  return !!(expense.computedFields && expense.computedFields[index]);
}

/**
 * 處理明細輸入，並執行自動計算邏輯
 */
function handleDetailInput(event: Event, index: number) {
  if (!currentDetail.value) return;

  const input = event.target as HTMLInputElement;
  const val = parseInt(input.value.replace(/[^\d]/g, '')) || 0;
  currentDetail.value.details[index] = val;
  
  // 處理自動計算欄位 (OT系列：子項目加總到主項目)
  if (currentDetail.value.computedFields) {
     for (const [targetIdx, srcIndices] of Object.entries(currentDetail.value.computedFields)) {
        if (srcIndices.includes(index)) {
           let sum = 0;
           srcIndices.forEach(src => sum += (currentDetail.value!.details[src] || 0));
           currentDetail.value.details[Number(targetIdx)] = sum;
        }
     }
  }

  // 更新該月總支出金額 (排除自動計算欄位，避免重複加總)
  let total = 0;
  const computedKeys = currentDetail.value.computedFields ? Object.keys(currentDetail.value.computedFields).map(Number) : [];
  for (const k in currentDetail.value.details) {
     if (!computedKeys.includes(Number(k))) {
        total += currentDetail.value.details[k];
     }
  }
  currentDetail.value.expenseTotal = total;
  input.value = formatNumber(val); // 重新格式化當前輸入框
}

/**
 * 儲存月度明細資料
 */
function saveData() {
  isLoading.value = true;
  setTimeout(() => {
    // 將修改寫回 expenses 陣列
    const targetIdx = expenses.value.findIndex(e => 
      e.venue === currentDetail.value?.venue && 
      e.year === currentDetail.value?.year && 
      e.month === currentDetail.value?.month
    );
    
    if (targetIdx !== -1 && currentDetail.value) {
      expenses.value[targetIdx] = currentDetail.value;
    }
    
    // 如果目前也在查看年度視圖，需要更新 currentGroup (重新觸發 computed)
    if (currentGroup.value) {
        // 因為 computed 依賴 expenses，這裡不需要手動更新 currentGroup，
        // 但為了 UI 立即反應，這裡可以做一些輕量操作
    }

    isLoading.value = false;
    showToast('資料已儲存');
    currentView.value = 'year';
  }, 800);
}

// --- 請領 (Request) Modal 邏輯 ---

/**
 * 開啟請領 Modal (新增或編輯)
 */
function openRequestModal(request: ExpenseRecord | null) {
  editingRequest.value = request;
  if (request) {
    // 編輯模式：填入現有資料
    requestForm.month = request.month;
    requestForm.amount = formatNumber(request.requestTotal);
    requestForm.requestDate = request.documentData?.requestDate || '';
    requestForm.requestNumber = request.documentData?.requestNumber || '';
    requestForm.approvalDate = request.documentData?.approvalDate || '';
    requestForm.approvalNumber = request.documentData?.approvalNumber || '';
    requestForm.isNoRequest = request.isNoRequest;
  } else {
    // 新增模式：重置表單
    requestForm.month = '';
    requestForm.amount = '';
    requestForm.requestDate = '';
    requestForm.requestNumber = '';
    requestForm.approvalDate = '';
    requestForm.approvalNumber = '';
    requestForm.isNoRequest = false;
    editingRequest.value = null;
  }
  showRequestModal.value = true;
}

function closeRequestModal() {
  showRequestModal.value = false;
}

/**
 * 請領金額輸入格式化
 */
function formatRequestAmount(event: Event) {
  const input = event.target as HTMLInputElement;
  const val = input.value.replace(/[^\d]/g, '');
  requestForm.amount = val ? parseInt(val).toLocaleString() : '';
}

/**
 * 設定為「本月無須請領」
 */
function setNoRequest() {
  requestForm.isNoRequest = true;
  requestForm.amount = 0;
  saveRequest();
}

/**
 * 儲存請領資料
 */
function saveRequest() {
  if (!requestForm.month) {
    showToast('請選擇月份');
    return;
  }
  
  if (!currentGroup.value) return;

  // 尋找對應的月度 Expense 物件
  const expense = expenses.value.find(e => 
    e.venue === currentGroup.value!.venue && 
    e.year === currentGroup.value!.year && 
    e.month === Number(requestForm.month)
  );

  if (expense) {
    expense.isNoRequest = requestForm.isNoRequest;
    // 移除逗號後轉數字
    expense.requestTotal = requestForm.isNoRequest ? 0 : parseInt(requestForm.amount.toString().replace(/,/g, '')) || 0;
    
    if (!expense.documentData) {
       expense.documentData = { requestDate: '', requestNumber: '', approvalDate: '', approvalNumber: '' };
    }
    expense.documentData.requestDate = requestForm.requestDate;
    expense.documentData.requestNumber = requestForm.requestNumber;
    expense.documentData.approvalDate = requestForm.approvalDate;
    expense.documentData.approvalNumber = requestForm.approvalNumber;

    showToast('請領資料已更新');
    closeRequestModal();
  } else {
    showToast('錯誤：找不到對應月份資料');
  }
}

// --- 刪除功能 ---

function confirmDeleteRequest(request: ExpenseRecord) {
  itemToDelete.value = request;
  showConfirmDialog.value = true;
}

function deleteRequest() {
  if (itemToDelete.value) {
    itemToDelete.value.requestTotal = 0;
    itemToDelete.value.isNoRequest = false;
    // 重置公文資料
    itemToDelete.value.documentData = { requestDate: '', requestNumber: '', approvalDate: '', approvalNumber: '' };
    showToast('已刪除請領資料');
  }
  showConfirmDialog.value = false;
  itemToDelete.value = null;
}

function showToast(msg: string) {
  toast.message = msg;
  toast.show = true;
  setTimeout(() => toast.show = false, 3000);
}

// --- 初始化 Mock Data ---
onMounted(() => {
  const data: ExpenseRecord[] = [];
  const years = [2025, 2024, 2023];
  
  years.forEach(year => {
    for (let month = 1; month <= 12; month++) {
      venueTemplates.forEach(template => {
        const budget = Math.floor(Math.random() * 50000000) + 30000000;
        
        const expense: ExpenseRecord = {
          venue: template.name,
          type: template.type,
          year: year,
          month: month,
          expenseTotal: 0,
          requestTotal: 0,
          details: {},
          expenseItems: template.expenseItems,
          computedFields: template.computedFields,
          documentData: { requestDate: '', requestNumber: '', approvalDate: '', approvalNumber: '' },
          budgetData: { central: budget * 0.6, local: budget * 0.4 },
          contractData: { total: budget * 0.9, plan3: budget * 0.85, contractAmount: budget * 0.9 },
          isNoRequest: false
        };
        
        // 模擬數據填充
        let total = 0;
        const itemCount = template.type === 'BOT' ? 6 : template.expenseItems.length;
        for(let i = 0; i < itemCount; i++) {
           const val = Math.floor(Math.random() * 500000);
           expense.details[i] = val;
           total += val;
        }
        expense.expenseTotal = total;
        
        // 模擬2月有請領
        if (month === 2) {
           expense.requestTotal = Math.floor(total * 0.8);
           expense.documentData.requestDate = `${year}-02-15`;
           expense.documentData.requestNumber = `府水字第${year}0215號`;
        }

        data.push(expense);
      });
    }
  });
  expenses.value = data;
});
</script>

<style scoped>
/* CSS RESET & VARIABLES */
* { margin: 0; padding: 0; box-sizing: border-box; }
:root {
  --primary-color: #1976d2; --primary-dark: #1565c0;
  --secondary-color: #90caf9; --accent-color: #64b5f6; --background-color: #f5f9ff;
  --card-background: #ffffff; --text-primary: #263238; --text-secondary: #546e7a;
  --text-light: #90a4ae; --border-color: #e1f5fe;
  --shadow-sm: 0 2px 4px rgba(0,0,0,0.05); --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
  --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  --success-color: #4caf50; --warning-color: #ff9800; --danger-color: #f44336;
  
  --bot-bg: #e3f2fd; --bot-color: #1565c0; --bot-border: #bbdefb;
  --rot-bg: #f3e5f5; --rot-color: #7b1fa2; --rot-border: #ce93d8;
  --ot-bg: #e8f5e8; --ot-color: #2e7d32; --ot-border: #a5d6a7;
  --otr-bg: #fff3e0; --otr-color: #ef6c00; --otr-border: #ffcc80;
  --otpip-bg: #fce4ec; --otpip-color: #c2185b; --otpip-border: #f8bbd9;
}

body {
  font-family: 'Microsoft JhengHei', sans-serif;
  background: var(--background-color);
  min-height: 100vh; color: var(--text-primary); line-height: 1.6;
}

.container {
  max-width: 1800px; margin: 0 auto; background: var(--card-background);
  border-radius: 16px; box-shadow: var(--shadow-lg); overflow: hidden;
  border: 1px solid var(--border-color); animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

.header {
  background: linear-gradient(135deg, var(--primary-light) 0%, var(--primary-color) 100%);
  color: white; padding: 30px; position: relative; overflow: hidden;
}
.header h1 { font-size: 28px; margin-bottom: 8px; display: flex; align-items: center; gap: 12px; }
.header p { opacity: 0.9; font-size: 16px; }

.content { padding: 30px; }

/* Flexbox Layouts (Replacing Grid) */
.filter-section {
  background: linear-gradient(to right, rgba(25, 118, 210, 0.05), rgba(66, 165, 245, 0.05));
  padding: 25px; border-radius: 12px; margin-bottom: 30px; border: 1px solid var(--border-color);
}
.filter-grid, .year-summary, .form-grid, .expense-grid {
  display: flex; flex-wrap: wrap; margin: -10px; /* Negative margin for gap compensation */
}
.filter-field, .summary-card, .form-field, .expense-item {
  padding: 10px; box-sizing: border-box;
}

/* Specific widths for Flex items */
.filter-field { flex: 0 0 33.33%; max-width: 33.33%; display: flex; flex-direction: column; gap: 8px; }
.summary-card { 
  flex: 0 0 20%; max-width: 20%; 
  background: linear-gradient(135deg, rgba(25, 118, 210, 0.05) 0%, rgba(66, 165, 245, 0.1) 100%);
  border-radius: 12px; margin: 10px; text-align: center; border: 1px solid var(--border-color); padding: 20px;
}
.form-field { flex: 0 0 25%; max-width: 25%; display: flex; flex-direction: column; gap: 8px; }
.expense-item { 
  flex: 0 0 100%; display: flex; align-items: center; 
  background: var(--card-background); border-radius: 12px; border: 1px solid var(--border-color);
  margin-bottom: 15px; padding: 20px; transition: var(--transition);
}

.filter-title, .form-section-title { font-weight: 600; color: var(--primary-dark); margin-bottom: 10px; display: flex; align-items: center; gap: 10px; }
.filter-input, .filter-select, .form-input, .expense-input {
  width: 100%; padding: 12px 15px; border: 2px solid var(--border-color); border-radius: 8px; background: var(--card-background);
}
.expense-input { text-align: right; width: 200px; }
.filter-buttons { display: flex; gap: 10px; align-items: flex-end; padding: 10px; }

/* Buttons */
.btn-search { background: linear-gradient(135deg, var(--primary-light) 0%, var(--primary-color) 100%); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; }
.btn-reset { background: var(--card-background); color: var(--primary-color); border: 2px solid var(--border-color); padding: 12px 24px; border-radius: 8px; cursor: pointer; }
.btn-edit { background: linear-gradient(135deg, var(--primary-light) 0%, var(--primary-color) 100%); color: white; border: none; padding: 8px 14px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 4px; font-size: 12px; }
.view-mode { background: linear-gradient(135deg, var(--secondary-color) 0%, var(--accent-color) 100%); }
.btn-delete { background: linear-gradient(135deg, var(--danger-color) 0%, #e57373 100%); color: white; border: none; padding: 8px 14px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 4px; font-size: 12px; }
.btn-add { background: linear-gradient(135deg, var(--success-color) 0%, #66bb6a 100%); color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; }
.btn-secondary { background: var(--card-background); color: var(--primary-color); border: 2px solid var(--border-color); padding: 10px 20px; border-radius: 8px; cursor: pointer; }
.btn-primary { background: linear-gradient(135deg, var(--primary-light) 0%, var(--primary-color) 100%); color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; }
.btn-no-request { background: #757575; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; display: flex; gap: 8px; align-items: center; }
.btn-no-request:disabled { opacity: 0.5; cursor: not-allowed; }

/* Type Filters */
.type-filter-section { background: rgba(25, 118, 210, 0.03); padding: 20px; border-radius: 12px; margin-bottom: 30px; border: 1px solid var(--border-color); }
.type-buttons { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }
.type-btn { padding: 10px 20px; border-radius: 8px; cursor: pointer; background: var(--card-background); border: 2px solid var(--border-color); color: var(--text-secondary); }
.type-btn.active { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.type-btn.bot.active { background: var(--bot-color); border-color: var(--bot-border); }
.type-btn.rot.active { background: var(--rot-color); border-color: var(--rot-border); }
.type-btn.ot.active { background: var(--ot-color); border-color: var(--ot-border); }
.type-btn.otr.active { background: var(--otr-color); border-color: var(--otr-border); }
.type-btn.otpip.active { background: var(--otpip-color); border-color: var(--otpip-border); }

/* Table */
.table-container { overflow-x: auto; border-radius: 12px; border: 1px solid var(--border-color); margin-bottom: 20px; box-shadow: var(--shadow-sm); }
table { width: 100%; border-collapse: collapse; background: var(--card-background); }
thead { background: linear-gradient(135deg, var(--secondary-color) 0%, var(--accent-color) 100%); color: white; }
th, td { padding: 16px; text-align: left; white-space: nowrap; }
tbody tr { border-bottom: 1px solid var(--border-color); transition: var(--transition); }
tbody tr:hover { background: rgba(25, 118, 210, 0.05); }

/* Badges & Status */
.type-badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; border: 1px solid; display: inline-block; }
.type-badge.bot { background: var(--bot-bg); color: var(--bot-color); border-color: var(--bot-border); }
.type-badge.rot { background: var(--rot-bg); color: var(--rot-color); border-color: var(--rot-border); }
.type-badge.ot { background: var(--ot-bg); color: var(--ot-color); border-color: var(--ot-border); }
.type-badge.otr { background: var(--otr-bg); color: var(--otr-color); border-color: var(--otr-border); }
.type-badge.otpip { background: var(--otpip-bg); color: var(--otpip-color); border-color: var(--otpip-border); }
.mode-badge { padding: 6px 16px; border-radius: 12px; font-size: 13px; color: white; margin-left: 10px; }
.mode-badge.edit { background: var(--primary-color); }
.mode-badge.view { background: var(--secondary-color); }

.execution-rate { display: inline-flex; align-items: center; gap: 8px; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; }
.execution-rate.high { background: rgba(76, 175, 80, 0.1); color: var(--success-color); border: 1px solid rgba(76, 175, 80, 0.3); }
.execution-rate.medium { background: rgba(255, 152, 0, 0.1); color: var(--warning-color); border: 1px solid rgba(255, 152, 0, 0.3); }
.execution-rate.low { background: rgba(244, 67, 54, 0.1); color: var(--danger-color); border: 1px solid rgba(244, 67, 54, 0.3); }
.execution-rate.over { background: rgba(244, 67, 54, 0.15); color: var(--danger-color); border: 2px solid var(--danger-color); }
.execution-rate.no-request { background: #eee; color: #777; border: 1px solid #ccc; }

/* Year View Details */
.year-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid var(--border-color); }
.year-nav-tabs { display: flex; gap: 10px; margin-bottom: 20px; border-bottom: 2px solid var(--border-color); }
.year-nav-tab { padding: 12px 24px; border-radius: 8px 8px 0 0; cursor: pointer; background: var(--card-background); border: 2px solid var(--border-color); border-bottom: none; }
.year-nav-tab.active { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.request-table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding: 10px; }
.summary-value { font-size: 24px; font-weight: bold; color: var(--primary-color); margin-top: 5px; }
.summary-label { font-size: 14px; color: var(--text-secondary); }

/* Detail View */
.detail-header { display: flex; justify-content: space-between; margin-bottom: 30px; border-bottom: 2px solid var(--border-color); padding-bottom: 20px; }
.detail-title { display: flex; align-items: center; gap: 15px; }
.expense-category { margin-bottom: 20px; width: 100%; border: 1px solid var(--border-color); padding: 15px; border-radius: 12px; background: rgba(25, 118, 210, 0.03); }
.category-title { font-size: 18px; font-weight: 600; color: var(--primary-dark); margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid var(--border-color); }
.expense-label { flex: 1; font-weight: 500; }
.detail-total { margin-top: 20px; padding: 25px; background: rgba(25, 118, 210, 0.05); border-radius: 12px; display: flex; justify-content: space-between; align-items: center; border: 1px solid var(--border-color); font-size: 20px; font-weight: bold; color: var(--primary-dark); }
.document-section { background: rgba(25, 118, 210, 0.05); padding: 25px; border-radius: 12px; margin-top: 20px; border: 1px solid var(--border-color); }
.document-item { display: flex; align-items: center; background: var(--card-background); padding: 20px; margin-bottom: 15px; border-radius: 12px; border: 1px solid var(--border-color); }
.document-inputs { display: flex; gap: 15px; align-items: center; }
.document-input-group { display: flex; flex-direction: column; gap: 5px; }

/* Modals */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 2000; display: none; justify-content: center; align-items: center; }
.modal-overlay.active { display: flex; animation: fadeIn 0.3s; }
.modal { background: white; border-radius: 16px; width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto; }
.modal-header { background: linear-gradient(135deg, var(--primary-light) 0%, var(--primary-color) 100%); color: white; padding: 20px; display: flex; justify-content: space-between; align-items: center; }
.modal-body { padding: 25px; }
.modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; }
.confirm-dialog { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 3000; display: none; justify-content: center; align-items: center; }
.confirm-dialog.active { display: flex; }
.confirm-content { background: white; padding: 30px; border-radius: 12px; text-align: center; width: 400px; }
.confirm-icon { font-size: 48px; color: var(--danger-color); margin-bottom: 20px; }
.confirm-actions { display: flex; justify-content: center; gap: 12px; margin-top: 25px; }

/* Utilities */
.action-buttons { display: flex; gap: 8px; justify-content: center; }
.pagination { display: flex; justify-content: center; align-items: center; gap: 10px; margin-top: 20px; padding: 20px; }
.pagination-button { padding: 8px 12px; border: 1px solid var(--border-color); background: white; cursor: pointer; border-radius: 4px; }
.pagination-button.active { background: var(--primary-color); color: white; }
.pagination-button:disabled { opacity: 0.5; cursor: not-allowed; }
.loader { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(255,255,255,0.8); z-index: 1000; display: none; justify-content: center; align-items: center; }
.loader.active { display: flex; }
.loader-spinner { width: 50px; height: 50px; border: 5px solid var(--border-color); border-top: 5px solid var(--primary-color); border-radius: 50%; animation: spin 1s linear infinite; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
.toast { position: fixed; bottom: 20px; right: 20px; background: var(--primary-color); color: white; padding: 16px 24px; border-radius: 8px; transform: translateX(400px); transition: transform 0.3s; z-index: 1001; display: flex; align-items: center; gap: 12px; }
.toast.show { transform: translateX(0); }
.actions { display: flex; justify-content: flex-end; gap: 15px; margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--border-color); }

/* RWD */
@media (max-width: 768px) {
  .filter-field, .summary-card, .form-field, .expense-item { flex: 0 0 100%; max-width: 100%; }
  .expense-item { flex-direction: column; align-items: flex-start; }
  .expense-input { width: 100%; }
  .document-item { flex-direction: column; align-items: flex-start; }
  .document-inputs { flex-direction: column; width: 100%; }
  .document-input-group { width: 100%; }
}
</style>