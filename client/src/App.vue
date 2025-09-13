<template>
  <div class="min-h-screen w-full px-3 md:px-6 py-4 md:py-6 animate-fade-in-up">
    <div class="flex gap-4 md:gap-6">

      <!-- Main content -->
      <main ref="mainContent" class="flex-1 w-full">
        <PageHeader
          v-if="isAuthed"
          :title="currentTitle"
          :show-back="!isDashboard"
          :show-home="true"
          :show-logout="isDashboard"
          @back="goBack"
          @home="tab = 'dashboard'"
          @logout="onLogout"
        />
        <transition name="page" mode="out-in">
          <!-- Panels -->
          <section v-if="!isAuthed" key="login">
            <Login />
          </section>
          <section v-else-if="tab==='dashboard'" key="dashboard">
            <Dashboard :is-admin="user.role==='admin'" @go-fill="user.role !== 'operator' && selectForm($event)" @open-daily="user.role !== 'operator' && (dailyMode='fill', tab='daily')" @open-tpm="user.role !== 'operator' && (tpmMode='fill', tab='tpm')" @open-export="user.role !== 'operator' && (tab='export')" @open-corrective="user.role !== 'operator' && (tab='corrective')" @open-sparepart="user.role !== 'operator' && (tab='sparepart')" @open-manage="user.role === 'admin' && (tab='manage')" @open-users="user.role === 'admin' && (tab='users')" @open-workorder="tab='workorder'" />
          </section>
          <section v-else-if="tab==='daily' && user.role !== 'operator'" key="daily">
            <DailyCheckDashboard :forms="forms" :mode="dailyMode" @go-fill="selectForm" @go-export="selectFormForExport" @navigate-to-manage-forms="navigateToManageForms" />
          </section>
          <section v-else-if="tab==='tpm' && user.role !== 'operator'" key="tpm">
            <TPMDashboard ref="tpmRef" :forms="tpmForms" :mode="tpmMode" @go-fill="selectForm" @go-export="selectFormForExport" />
          </section>
          <section v-else-if="tab==='sparepart' && user.role !== 'operator'" key="sparepart">
            <SparepartDashboard ref="sparepartRef" />
          </section>
          <section v-else-if="tab==='fill' && user.role !== 'operator'" key="fill">
            <FillForm :current-form="currentForm" :loading="loadingCurrent" :machine-id="selectedMachineId" :schedule="selectedSchedule" :performed-date="selectedDate" :assignment-id="selectedAssignmentId" @submitted="onSubmitted" />
          </section>
          <section v-else-if="tab==='manage' && user.role==='admin'" key="manage">
            <ManageForm ref="manageRef" :forms="forms" @refresh-forms="refreshForms" @select-form="selectForm" @navigate-to-dashboard="tab = $event" />
          </section>
          <section v-else-if="tab==='export' && user.role !== 'operator'" key="export">
            <DataExport :current-form="currentForm" />
          </section>
          <section v-else-if="tab==='users' && user.role === 'admin'" key="users">
            <UsersAdmin />
          </section>
          <section v-else-if="tab==='corrective' && user.role !== 'operator'" key="corrective">
            <CorrectiveForm />
          </section>
          <section v-else-if="tab==='workorder'" key="workorder">
            <WorkOrderDashboard @open-workorder-perbaikan="tab='workorder-perbaikan'" @open-workorder-improvement="tab='workorder-improvement'" />
          </section>
          <section v-else-if="tab==='workorder-perbaikan'" key="workorder-perbaikan">
            <WorkOrderPerbaikan />
          </section>
          <section v-else-if="tab==='workorder-improvement'" key="workorder-improvement">
            <WorkOrderImprovement />
          </section>
        </transition>
      </main>
    </div>
    <Snackbar />
  </div>
</template>

<script setup>
import SparepartDashboard from './pages/SparepartDashboard.vue';
import PageHeader from './components/PageHeader.vue';
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import FillForm from './pages/FillForm.vue';
import ManageForm from './pages/ManageForm.vue';
import DataExport from './pages/DataExport.vue';
import UsersAdmin from './pages/UsersAdmin.vue';
import CorrectiveForm from './pages/CorrectiveForm.vue';
import WorkOrderDashboard from './pages/WorkOrderDashboard.vue';
import WorkOrderPerbaikan from './pages/WorkOrderPerbaikan.vue';
import WorkOrderImprovement from './pages/WorkOrderImprovement.vue';
import Dashboard from './pages/Dashboard.vue';
import DailyCheckDashboard from './pages/DailyCheckDashboard.vue';
import TPMDashboard from './pages/TPMDashboard.vue';
import Snackbar from './components/Snackbar.vue';
import Login from './pages/Login.vue';
import { token, currentUser as user, authFetch, logout as doLogout } from './lib/auth.js';
import { showToast } from './lib/toast.js';
import { subscribe } from './lib/events.js';
import { API_BASE as API } from './lib/api.js';

const mainContent = ref(null);
const sparepartRef = ref(null);
const tpmRef = ref(null);
const tab = ref('dashboard');
const dailyMode = ref('fill');
const tpmMode = ref('fill');
const forms = ref([]);
const tpmForms = ref([]);
const selectedFormId = ref(localStorage.getItem('lastFormId') || '');
const selectedMachineId = ref(null);
const selectedSchedule = ref('');
const selectedDate = ref('');
const selectedAssignmentId = ref(null);
const currentForm = ref(null);
const loadingForms = ref(false);
const loadingCurrent = ref(false);
const history = ref([]);

// State management for component internal states
const componentStates = ref({
  tpm: {
    selectedArea: '',
    machines: [],
    showAssignments: false,
    userAssignments: [],
    selectedMachine: null
  },
  sparepart: {
    showForm: false,
    editedId: null,
    activeTab: 'transaksi',
    selectedItem: null,
    currentStock: 0
  }
});

const isAuthed = computed(() => !!token.value);
const isDashboard = computed(() => tab.value === 'dashboard');

const currentTitle = computed(() => {
  const titles = {
    dashboard: 'Dashboard',
    daily: 'Daily Check',
    tpm: 'TPM',
    sparepart: 'Sparepart',
    fill: 'Fill Form',
    manage: 'Manage Forms',
    export: 'Data Export',
    users: 'Users',
    corrective: 'Corrective',
    workorder: 'Work Orders',
    'workorder-perbaikan': 'Work Order Perbaikan',
    'workorder-improvement': 'Work Order Improvement'
  };
  return titles[tab.value] || tab.value;
});

const navClass = (name) => `w-full text-left inline-flex items-center gap-3 px-4 py-3 rounded-xl transition shadow-lg active:scale-95 ${tab.value===name? 'bg-[#1a73e8] text-white hover:bg-[#1765cc]':'bg-white/80 dark:bg-[#2a2a2a] border dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#262626]'}`;
const mobileNavClass = (name) => `flex flex-col items-center justify-center rounded-lg py-2 ${tab.value===name? 'bg-[#1a73e8] text-white':'bg-white dark:bg-[#1e1e1e] border dark:border-gray-700 text-gray-700 dark:text-gray-200'}`;

async function fetchJSON(url, opts={}){
  const res = await authFetch(url, { headers: { 'Content-Type':'application/json' }, ...opts });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function refreshForms(){
  if (!isAuthed.value) return;
  try {
    loadingForms.value = true;
    const list = await fetchJSON(`${API}/api/forms?type=daily`);
    forms.value = list;
    try { tpmForms.value = await fetchJSON(`${API}/api/forms?type=tpm`); } catch {}
    // keep selection valid across both daily and TPM
    const allForms = [...(forms.value||[]), ...(tpmForms.value||[])];
    const exists = allForms.some(f => String(f.id) === String(selectedFormId.value));
    const last = localStorage.getItem('lastFormId');
    if (!exists) {
      if (last && allForms.some(f => String(f.id) === String(last))) selectedFormId.value = last;
      else if (selectedFormId.value) selectedFormId.value = '';
    }
    if (selectedFormId.value) await refreshSelectedForm();
  } catch (e) { /* ignore, toast optional */ }
  finally { loadingForms.value = false; }
}

async function refreshSelectedForm(){
  if (!selectedFormId.value) { currentForm.value=null; return; }
  try {
    loadingCurrent.value = true;
    currentForm.value = await fetchJSON(`${API}/api/forms/${selectedFormId.value}`);
  } catch (e) {
    currentForm.value = null;
  } finally {
    loadingCurrent.value = false;
  }
}

function onSelectChange(){
  localStorage.setItem('lastFormId', String(selectedFormId.value||''));
  refreshSelectedForm();
}

function selectForm(payload){
  if (user.role === 'operator') return;
  const isObj = payload && typeof payload === 'object';
  selectedFormId.value = isObj ? payload.formId : payload;
  selectedMachineId.value = isObj ? (payload.machineId ?? null) : null;
  selectedSchedule.value = isObj ? (payload.schedule || '') : '';
  selectedDate.value = isObj ? (payload.date || '') : '';
  selectedAssignmentId.value = isObj ? (payload.assignmentId ?? null) : null;
  refreshSelectedForm();
  tab.value = 'fill';
}
function selectFormForExport(payload){
  if (user.role === 'operator') return;
  const isObj = payload && typeof payload === 'object';
  selectedFormId.value = isObj ? payload.formId : payload;
  refreshSelectedForm();
  tab.value = 'export';
}
function onSubmitted(){
  tab.value = 'dashboard';
}

watch(isAuthed, (v) => { if (v) refreshForms(); else { forms.value=[]; currentForm.value=null; } });
watch(tab, (newTab, oldTab) => {
  if (newTab !== oldTab) {
    if (newTab === 'dashboard') {
      history.value = [];
      // Clear component states when going to dashboard
      componentStates.value.tpm = { selectedArea: '', machines: [], showAssignments: false, userAssignments: [], selectedMachine: null };
      componentStates.value.sparepart = { showForm: false, editedId: null, activeTab: 'transaksi', selectedItem: null, currentStock: 0 };
      nextTick(() => {
        mainContent.value?.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      });
    } else if (newTab === 'tpm') {
      // Restore TPM state
      if (tpmRef.value) {
        tpmRef.value.selectedArea = componentStates.value.tpm.selectedArea;
        tpmRef.value.machines = componentStates.value.tpm.machines;
        tpmRef.value.showAssignments = componentStates.value.tpm.showAssignments;
        tpmRef.value.userAssignments = componentStates.value.tpm.userAssignments;
        tpmRef.value.selectedMachine = componentStates.value.tpm.selectedMachine;
      }
    } else if (newTab === 'sparepart') {
      // Restore Sparepart state
      if (sparepartRef.value) {
        sparepartRef.value.showForm = componentStates.value.sparepart.showForm;
        sparepartRef.value.editedId = componentStates.value.sparepart.editedId;
        sparepartRef.value.activeTab = componentStates.value.sparepart.activeTab;
        sparepartRef.value.selectedItem = componentStates.value.sparepart.selectedItem;
        sparepartRef.value.currentStock = componentStates.value.sparepart.currentStock;
      }
    } else {
      history.value.push(oldTab);
    }
  }
  try { sessionStorage.setItem('tab', newTab); } catch {}
  if (!isAuthed.value) return;
  if ((newTab==='fill' || newTab==='export') && selectedFormId.value) refreshSelectedForm();
});

// Watch for component state changes to save them
watch(() => tpmRef.value?.selectedArea, (newVal) => {
  if (tpmRef.value) {
    componentStates.value.tpm.selectedArea = newVal;
  }
});
watch(() => tpmRef.value?.machines, (newVal) => {
  if (tpmRef.value) {
    componentStates.value.tpm.machines = newVal;
  }
});
watch(() => tpmRef.value?.showAssignments, (newVal) => {
  if (tpmRef.value) {
    componentStates.value.tpm.showAssignments = newVal;
  }
});
watch(() => tpmRef.value?.userAssignments, (newVal) => {
  if (tpmRef.value) {
    componentStates.value.tpm.userAssignments = newVal;
  }
});
watch(() => tpmRef.value?.selectedMachine, (newVal) => {
  if (tpmRef.value) {
    componentStates.value.tpm.selectedMachine = newVal;
  }
});

watch(() => sparepartRef.value?.showForm, (newVal) => {
  if (sparepartRef.value) {
    componentStates.value.sparepart.showForm = newVal;
  }
});
watch(() => sparepartRef.value?.editedId, (newVal) => {
  if (sparepartRef.value) {
    componentStates.value.sparepart.editedId = newVal;
  }
});
watch(() => sparepartRef.value?.activeTab, (newVal) => {
  if (sparepartRef.value) {
    componentStates.value.sparepart.activeTab = newVal;
  }
});
watch(() => sparepartRef.value?.selectedItem, (newVal) => {
  if (sparepartRef.value) {
    componentStates.value.sparepart.selectedItem = newVal;
  }
});
watch(() => sparepartRef.value?.currentStock, (newVal) => {
  if (sparepartRef.value) {
    componentStates.value.sparepart.currentStock = newVal;
  }
});

// New form from header
const manageRef = ref(null);
function startNewForm(){ tab.value = 'manage'; requestAnimationFrame(() => { manageRef.value?.newForm?.(); }); }


function goBack() {
  // Handle internal sub-view back first
  if (tab.value === 'sparepart') {
    if (sparepartRef?.handleBack?.()) return;
  } else if (tab.value === 'tpm') {
    if (tpmRef?.handleBack?.()) return;
  }
  // Then tab back
  if (history.value.length > 0) {
    const prev = history.value.pop();
    tab.value = prev;
  } else {
    tab.value = 'dashboard';
  }
}

function navigateToManageForms(filters) {
  tab.value = 'manage';
  // Set the filter type if provided
  if (filters?.type && manageRef.value) {
    manageRef.value.filterType = filters.type;
    manageRef.value.refreshFormsByType();
  }
}

function onLogout(){
  doLogout();
  showToast('Anda telah logout', { type:'success' });
}

onMounted(() => {
  try {
    const saved = sessionStorage.getItem('tab');
    if (saved) tab.value = saved;
  } catch {}
});

// Realtime: refresh forms when forms change elsewhere
let unsubs = [];
onMounted(() => {
  unsubs = [
    subscribe('form_saved', () => { if (isAuthed.value) refreshForms(); }),
    subscribe('form_deleted', () => { if (isAuthed.value) refreshForms(); }),
  ];
});
onUnmounted(() => { unsubs.forEach(fn => fn()); unsubs=[]; });
</script>

<style>
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in-up { animation: fadeInUp .35s ease-out both; }

.page-enter-active {
  transition: all 0.4s ease-out;
}
.page-leave-active {
  transition: opacity 0.3s ease-in;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.page-leave-to {
  opacity: 0;
}


body::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('https://mexico-now.com/wp-content/uploads/2022/09/jabil-office.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  filter: blur(2.5px);
  z-index: -1;
}

/* Make main content area transparent */
.min-h-screen {
  background: transparent !important;
}

/* Add black outline to all text */
* {
  text-shadow: -1px -1px 0 black, 1px -1px 0 black, -1px 1px 0 black, 1px 1px 0 black;
}
</style>
