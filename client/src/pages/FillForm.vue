<template>
  <div>
    <div v-if="props.loading" class="text-gray-500 dark:text-gray-400">Refreshing form…</div>
    <div v-else-if="!props.currentForm" class="text-gray-500 dark:text-gray-400">Pilih form terlebih dahulu.</div>
    <div v-else class="space-y-4">
      <div>
        <label class="block text-sm mb-1 dark:text-gray-300">Diisi oleh</label>
        <input v-model="submitter" :readonly="isOperator" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500" placeholder="Nama petugas" />
      </div>

      <div v-if="props.currentForm?.type==='tpm'">
        <label class="block text-sm mb-1 dark:text-gray-300">Jadwal Preventive</label>
        <template v-if="scheduleLocked">
          <input :value="scheduleRef" disabled class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-gray-100 dark:bg-[#1e1e1e] dark:text-gray-300" />
        </template>
        <template v-else>
          <select v-model="scheduleRef" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e]">
            <option value="">- Pilih -</option>
            <option v-for="s in scheduleChoices" :key="s" :value="s">{{ s }}</option>
          </select>
        </template>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        <div v-for="f in props.currentForm.fields" :key="f.field_key" class="p-3 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm transition hover:shadow-md animate-fade-in-up">
          <label class="block text-sm mb-1 dark:text-gray-300">
            {{ f.label }}
            <span v-if="f.unit" class="text-gray-500">({{ f.unit }})</span>
            <span v-if="f.required" class="text-red-600">*</span>
          </label>
          <component :is="fieldComponent(f)" v-model="values[f.field_key]" :field="f" />
        </div>
      </div>

      <!-- Catatan selalu ditempatkan di akhir -->
      <div>
        <label class="block text-sm mb-1 dark:text-gray-300">Catatan</label>
        <textarea v-model="note" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500" placeholder="Opsional"></textarea>
      </div>

      <div class="mt-6 flex gap-3">
        <button v-ripple @click="submitForm" class="px-4 py-2 rounded-xl bg-[#1a73e8] hover:bg-[#1765cc] text-white shadow active:scale-95">Simpan</button>
        <button v-ripple @click="resetForm" class="px-4 py-2 rounded-xl bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#262626] transition active:scale-95">Reset</button>
        <button v-if="props.currentForm?.type==='tpm' && props.assignmentId" v-ripple @click="openPendingModal" class="ml-auto px-4 py-2 rounded-xl bg-[#f59e0b] hover:bg-[#d97706] text-white shadow active:scale-95">Pending (Oper Shift)</button>
      </div>

      <!-- Pending modal using reusable component -->
      <Modal v-model="pendingOpen" title="Oper ke Teknisi">
        <div class="mb-4">
          <label class="block text-sm font-medium mb-1 dark:text-gray-300">Pilih Teknisi</label>
          <select v-model.number="pendingTarget" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8]">
            <option :value="null">- Pilih -</option>
            <option v-for="t in teknisiArea" :key="t.id" :value="t.id">{{ t.username }} ({{ t.area || '-' }})</option>
          </select>
        </div>
        <template #footer>
          <div class="flex justify-end space-x-3">
            <button type="button" @click="closePending" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">Batal</button>
            <button type="button" v-ripple @click="markPending" :disabled="!pendingTarget" class="px-4 py-2 rounded-lg bg-gradient-to-r from-[#f59e0b] to-[#d97706] hover:from-[#d97706] hover:to-[#b45309] text-white shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">Oper</button>
          </div>
        </template>
      </Modal>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, computed } from 'vue';
import FieldText from '../components/fields/FieldText.vue';
import FieldNumber from '../components/fields/FieldNumber.vue';
import FieldBoolean from '../components/fields/FieldBoolean.vue';
import FieldDate from '../components/fields/FieldDate.vue';
import FieldTime from '../components/fields/FieldTime.vue';
import FieldSelect from '../components/fields/FieldSelect.vue';
import FieldTextarea from '../components/fields/FieldTextarea.vue';
import Modal from '../components/Modal.vue';

const props = defineProps({ currentForm: { type: Object, default: null }, loading: { type: Boolean, default: false }, machineId: { type: [Number, String, null], default: null }, schedule: { type: String, default: '' }, performedDate: { type: String, default: '' }, assignmentId: { type: [Number, String, null], default: null } });
const emit = defineEmits(['submitted']);

import { API_BASE as API } from '../lib/api.js';
const submitter = ref('');
const note = ref('');
const values = reactive({});
const scheduleRef = ref('');
const allScheduleChoices = ['Weekly','Monthly','Quarterly','Semi Annually','Annually'];
const scheduleChoices = computed(() => {
  const opts = props.currentForm?.schedule_options;
  return Array.isArray(opts) && opts.length ? opts : allScheduleChoices;
});
const scheduleLocked = computed(() => props.currentForm?.type==='tpm' && !!props.schedule);

function fieldComponent(f){
  return ({
    text: FieldText, number: FieldNumber, boolean: FieldBoolean, date: FieldDate, time: FieldTime, select: FieldSelect, textarea: FieldTextarea
  })[f.type] || FieldText;
}

watch(() => props.currentForm, (cf) => {
  Object.keys(values).forEach(k => delete values[k]);
  if (!cf) return;
  for (const f of cf.fields || []) values[f.field_key] = f.type==='boolean' ? false : '';
});

watch(() => props.schedule, (s) => { scheduleRef.value = s || ''; }, { immediate: true });

import { showToast } from '../lib/toast.js';
import { authFetch, currentUser } from '../lib/auth.js';
const isOperator = computed(() => currentUser.value?.role !== 'admin');

// Pending modal state
const pendingOpen = ref(false);
const pendingTarget = ref(null);
const teknisiArea = ref([]);

function openPendingModal(){ pendingOpen.value = true; refreshTeknisiArea(); }
function closePending(){ pendingOpen.value = false; pendingTarget.value = null; }

async function refreshTeknisiArea(){
  try {
    // We don't know area here, but backend filters by area if provided; for simplicity, take all teknisi
    const res = await authFetch(`${API}/api/tpm/technicians`);
    if (res.ok) teknisiArea.value = await res.json();
  } catch {}
}

async function submitForm(){
  if (!props.currentForm) return showToast('Pilih form dahulu', { type: 'error' });
  // tpm schedule required
  if (props.currentForm?.type === 'tpm' && !scheduleRef.value) return showToast('Pilih jadwal preventive', { type:'error' });
  // simple required validation
  const missing = [];
  for (const f of props.currentForm.fields || []) {
    if (!f.required) continue;
    const v = values[f.field_key];
    const isEmpty = (v === '' || v === null || v === undefined);
    if (isEmpty) missing.push(f.label);
  }
  if (missing.length) return showToast(`Harap isi: ${missing.join(', ')}`, { type:'error' });
  const body = { submitted_by: currentUser.value?.username || submitter.value, note: note.value, values, schedule: scheduleRef.value || '', machine_id: props.machineId ?? null };
  if (props.performedDate) body.date = props.performedDate;
  const res = await authFetch(`${API}/api/forms/${props.currentForm.id}/submit`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  if (!res.ok) return showToast(await res.text(), { type:'error' });
  showToast('Tersimpan');
  resetForm();
  emit('submitted');
}

async function markPending(){
  if (!pendingTarget.value) { showToast('Pilih teknisi tujuan', { type:'error' }); return; }
  try {
    const res = await authFetch(`${API}/api/tpm/assignments/${props.assignmentId}/pending`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ user_id: pendingTarget.value }) });
    if (!res.ok) throw new Error(await res.text());
    showToast('Dioper ke teknisi terpilih');
    emit('submitted');
    closePending();
  } catch (e) {
    showToast(String(e?.message||e), { type:'error' });
  }
}

function resetForm(){
  submitter.value = currentUser.value?.username || ''; note.value='';
  scheduleRef.value = props.schedule || '';
  Object.keys(values).forEach(k => delete values[k]);
  for (const f of props.currentForm?.fields || []) values[f.field_key] = f.type==='boolean' ? false : '';
}

// Autofill from logged-in user
watch(() => currentUser.value?.username, (name) => {
  if (name) submitter.value = name;
}, { immediate: true });
</script>
