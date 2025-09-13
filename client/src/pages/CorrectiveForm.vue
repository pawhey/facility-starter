<template>
  <div class="space-y-8 animate-fade-in-up">
    <div class="grid md:grid-cols-3 gap-6">
      <div class="group">
        <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300 transition-colors">Area</label>
        <select v-model="meta.place" class="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200">
          <option value="">- Pilih Area -</option>
          <option value="UTILITY">UTILITY</option>
          <option value="SPECIAL PROCESS">SPECIAL PROCESS</option>
          <option value="WWTP">WWTP</option>
        </select>
      </div>
      <div class="group">
        <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300 transition-colors">Tanggal</label>
        <input type="date" v-model="meta.date" class="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200" />
      </div>
      <div class="group">
        <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300 transition-colors">No. WhatsApp (opsional)</label>
        <input v-model="meta.phone" class="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200" placeholder="62812xxxx" />
      </div>
    </div>

    <div class="flex items-center justify-between">
      <h3 class="text-xl font-bold text-gray-800 dark:text-gray-100">Item Corrective</h3>
      <button v-ripple class="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200" @click="addItem">Tambah Item</button>
    </div>

    <transition-group name="item" tag="div" class="space-y-4">
      <div v-for="(it, i) in items" :key="i" class="p-6 rounded-2xl bg-white dark:bg-[#1e1e1e] border-2 border-gray-100 dark:border-gray-700 shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300">
        <div class="mb-4 text-lg font-semibold text-blue-600 dark:text-blue-400">{{ i+1 }}.</div>
        <div class="grid md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Machine</label>
            <input v-model="it.machine" list="machineList" class="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200" placeholder="pilih / ketik" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Equipment</label>
            <input v-model="it.equipment" list="equipmentList" class="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200" placeholder="pilih / ketik" />
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Problem</label>
            <textarea v-model="it.problem" class="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200 resize-none" rows="3"></textarea>
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Action</label>
            <textarea v-model="it.action" class="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200 resize-none" rows="3"></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Mulai</label>
            <input type="time" v-model="it.time_start" class="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Selesai</label>
            <input type="time" v-model="it.time_end" class="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200" />
          </div>
          <div v-if="!it.status" class="md:col-span-2">
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Catatan</label>
            <textarea v-model="it.pending_note" class="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200 resize-none" rows="2" placeholder="Catatan tambahan atau overshift"></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Status</label>
            <div class="inline-flex rounded-xl overflow-hidden border-2 border-gray-200 dark:border-gray-600 shadow-sm">
              <button type="button" class="px-4 py-2 font-semibold transition-all duration-200" :class="it.status? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md':'bg-white dark:bg-[#1e1e1e] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#262626]'" @click="it.status=true">✔</button>
              <button type="button" class="px-4 py-2 border-l-2 border-gray-200 dark:border-gray-600 font-semibold transition-all duration-200" :class="!it.status? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md':'bg-white dark:bg-[#1e1e1e] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#262626]'" @click="it.status=false">❌</button>
            </div>
          </div>
        </div>
        <div class="mt-4 text-right">
          <button v-if="items.length>1" v-ripple class="px-4 py-2 rounded-xl bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-sm font-medium" @click="removeItem(i)">Hapus</button>
        </div>
      </div>
    </transition-group>

    <div class="mt-6 flex flex-wrap gap-4">
      <button v-ripple class="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 font-medium" @click="copyText">Salin Teks</button>
      <button v-ripple class="px-6 py-3 rounded-2xl bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 font-medium" @click="sendWhatsApp">Kirim WhatsApp</button>
      <button v-ripple class="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 font-medium" @click="saveRecord">Simpan</button>
    </div>

    <div class="mt-8">
      <h3 class="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">Riwayat Corrective</h3>
      <div class="flex flex-wrap items-end gap-4 mb-6">
        <div>
          <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">From</label>
          <input type="date" v-model="range.from" class="border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200"/>
        </div>
        <div>
          <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">To</label>
          <input type="date" v-model="range.to" class="border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200"/>
        </div>
        <div>
          <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Status</label>
          <select v-model="range.status" class="border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200">
            <option value="">Semua</option>
            <option value="done">Selesai (✔)</option>
            <option value="undone">Belum (❌)</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Area</label>
          <select v-model="range.place" class="border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm hover:shadow-md focus:shadow-lg focus:border-blue-400 dark:focus:border-blue-500 transition-all duration-200">
            <option value="">Semua</option>
            <option value="UTILITY">UTILITY</option>
            <option value="SPECIAL PROCESS">SPECIAL PROCESS</option>
            <option value="WWTP">WWTP</option>
          </select>
        </div>
        <button v-ripple class="px-4 py-3 rounded-xl bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 font-medium" @click="refreshHistory">Refresh</button>
        <a :href="exportTxtUrl" target="_blank" class="px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 font-medium text-center">Export TXT</a>
        <button v-ripple class="px-4 py-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 font-medium" @click="exportExcel">Export Excel</button>
      </div>
      <div class="rounded-2xl bg-white dark:bg-[#1e1e1e] border-2 border-gray-100 dark:border-gray-700 p-6 shadow-lg">
        <div v-if="history.length===0" class="text-center py-8 text-gray-500 dark:text-gray-400 text-lg">Belum ada data.</div>
        <transition-group name="history-item" tag="div" class="space-y-4">
          <div v-for="rec in history" :key="rec.id" class="p-4 rounded-xl bg-gray-50 dark:bg-[#151515] border border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-all duration-200">
            <div class="text-sm text-gray-600 dark:text-gray-400 mb-2">{{ new Date(rec.created_at).toLocaleString() }} • {{ rec.place }} • {{ rec.date }}</div>
            <pre class="whitespace-pre-wrap text-sm bg-white dark:bg-[#0f0f0f] p-3 rounded-lg border dark:border-gray-500 shadow-inner">{{ rec.text }}</pre>
            <div class="mt-3 flex gap-3">
              <button v-ripple class="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200 text-sm font-medium" @click="copy(rec.text)">Salin</button>
              <button v-ripple class="px-4 py-2 rounded-lg bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200 text-sm font-medium" @click="sendText(rec.text)">Kirim WA</button>
              <button v-if="isAdmin" v-ripple class="px-4 py-2 rounded-lg bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200 text-sm font-medium" @click="remove(rec.id)">Hapus</button>
            </div>
          </div>
        </transition-group>
      </div>
    </div>
  </div>

  <ConfirmDialog :visible="showConfirm" :message="confirmMessage" @confirm="handleConfirm" @cancel="showConfirm = false" />

  <!-- datalists -->
  <datalist id="machineList">
    <option v-for="m in machineOptions" :key="m" :value="m" />
  </datalist>
  <datalist id="equipmentList">
    <option v-for="e in equipmentOptions" :key="e" :value="e" />
  </datalist>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import { authFetch, currentUser } from '../lib/auth.js';
import { API_BASE as API } from '../lib/api.js';
import { showToast } from '../lib/toast.js';

const d = new Date();
const today = new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const meta = reactive({ place: '', date: today, phone: '' });
const items = ref([{ machine: '', equipment: '', problem: '', action: '', time_start: '', time_end: '', status: false }]);

const machineOptions = ref([]);
const equipmentOptions = ref([]);

const showConfirm = ref(false);
const confirmMessage = ref('');
const targetId = ref(null);

function addItem(){ items.value.push({ machine: '', equipment: '', problem: '', action: '', time_start: '', time_end: '', status: false }); }
function removeItem(i){ items.value.splice(i,1); }

function buildText(){
  const lines = [];
  const dateStr = meta.date;
  lines.push(`Update ${meta.place || '-'} ${dateStr}`);
  if (currentUser.value?.username) lines.push(`PIC: ${currentUser.value.username}`);
  const start = nextStart.value || 1;
  items.value.forEach((it, idx) => {
    const n = start + idx;
    const marker = it.status ? '✔' : '❌';
    lines.push(`${n}. ${marker} Machine : ${it.machine || '-'}`);
    lines.push(`Equipment : ${it.equipment || '-'}`);
    lines.push(`Problem : ${it.problem || '-'}`);
    lines.push(`Action : ${it.action || '-'}`);
    lines.push(`Time : ${(it.time_start||'-')} - ${(it.time_end||'-')}`);
    if (idx < items.value.length - 1) lines.push('');
  });
  return lines.join('\n');
}

async function copyText(){
  const text = buildText();
  try { await navigator.clipboard.writeText(text); showToast('Teks disalin', {type: 'success'}); } catch { showToast('Gagal menyalin', {type: 'error'}); }
}

function isMobile(){ return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent); }

function sendWhatsApp(){
  const text = encodeURIComponent(buildText());
  let url = '';
  if (meta.phone && /^\d{8,15}$/.test(meta.phone)) {
    url = `https://wa.me/${meta.phone}?text=${text}`;
  } else {
    url = isMobile() ? `whatsapp://send?text=${text}` : `https://web.whatsapp.com/send?text=${text}`;
  }
  window.open(url, '_blank');
}

const isAdmin = computed(() => currentUser.value?.role === 'admin');
async function saveRecord(){
  const body = { date: meta.date, place: meta.place, phone: meta.phone, items: items.value };
  const res = await authFetch(`${API}/api/corrective`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  if (!res.ok) { showToast(await res.text(), { type:'error' }); return; }
  showToast('Corrective disimpan');
  await fetchNextStart();
  refreshHistory();
}

const d2 = new Date();
const today2 = new Date(d2.getTime() - d2.getTimezoneOffset()*60000).toISOString().slice(0,10);
const range = reactive({ from: today2, to: today2, status: '', place: '' });
const history = ref([]);
const exportTxtUrl = computed(() => `${API}/api/corrective/export.txt?from=${range.from}&to=${range.to}${range.status?`&status=${range.status}`:''}${range.place?`&place=${encodeURIComponent(range.place)}`:''}`);

async function refreshHistory(){
  const q = new URLSearchParams({ from: range.from, to: range.to });
  if (range.status) q.set('status', range.status);
  if (range.place) q.set('place', range.place);
  const res = await authFetch(`${API}/api/corrective?${q.toString()}`);
  if(!res.ok){ showToast(await res.text(), { type:'error' }); return; }
  const data = await res.json();
  history.value = data.data || [];
}

async function exportExcel(){
  const params = new URLSearchParams({ from: range.from, to: range.to });
  if (range.status) params.set('status', range.status);
  if (range.place) params.set('place', range.place);
  const res = await authFetch(`${API}/api/corrective/export.xlsx?${params.toString()}`);
  if (!res.ok) { alert(await res.text()); return; }
  const blob = await res.blob();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `corrective_${range.from}_${range.to}.xlsx`;
  document.body.appendChild(link); link.click(); link.remove();
}

async function copy(text){ try { await navigator.clipboard.writeText(text); showToast('Disalin'); } catch { showToast('Gagal salin', { type:'error' }); } }
function sendText(text){
  const t = encodeURIComponent(text);
  const url = isMobile() ? `whatsapp://send?text=${t}` : `https://web.whatsapp.com/send?text=${t}`;
  window.open(url, '_blank');
}
async function remove(id){
  confirmMessage.value = 'Apakah Anda yakin ingin menghapus data ini?';
  targetId.value = id;
  showConfirm.value = true;
}

async function handleConfirm(){
  showConfirm.value = false;
  const id = targetId.value;
  const res = await authFetch(`${API}/api/corrective/${id}`, { method:'DELETE' });
  if(!res.ok){ showToast(await res.text(), { type:'error' }); return; }
  showToast('Dihapus');
  refreshHistory();
}

refreshHistory();

// Continuous numbering per user/day
const nextStart = ref(1);
async function fetchNextStart(){
  try{
    const q = new URLSearchParams({ date: meta.date });
    const r = await authFetch(`${API}/api/corrective/next-index?${q.toString()}`);
    if (r.ok){ const d = await r.json(); nextStart.value = Number(d.start)||1; }
  } catch {}
}
watch(() => meta.date, () => { fetchNextStart(); });
fetchNextStart();

// Load history-backed dropdowns for machine/equipment (area fixed by dropdown)
async function loadMachines(){
  const q = meta.place ? ('?place=' + encodeURIComponent(meta.place)) : '';
  try { const r = await authFetch(API + '/api/corrective/options/machines' + q); if (r.ok) { machineOptions.value = await r.json(); } } catch {}
}
async function loadEquipment(){
  const p = meta.place ? ('place=' + encodeURIComponent(meta.place)) : '';
  const firstMachine = items.value[0]?.machine || '';
  const m = firstMachine ? ('machine=' + encodeURIComponent(firstMachine)) : '';
  const qs = [p,m].filter(Boolean).join('&');
  const url = API + '/api/corrective/options/equipment' + (qs ? ('?' + qs) : '');
  try { const r = await authFetch(url); if (r.ok) { equipmentOptions.value = await r.json(); } } catch {}
}

loadMachines();
loadEquipment();
watch(() => meta.place, () => { loadMachines(); loadEquipment(); });
watch(() => items.value.map(i => i.machine).join('|'), () => loadEquipment());
</script>

<style scoped>
/* Item animations */
.item-enter-active, .item-leave-active {
  transition: all 0.5s ease;
}
.item-enter-from {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
}
.item-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}
.item-move {
  transition: transform 0.5s ease;
}

/* History item animations */
.history-item-enter-active, .history-item-leave-active {
  transition: all 0.3s ease;
}
.history-item-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}
.history-item-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
.history-item-move {
  transition: transform 0.3s ease;
}

/* Custom scrollbar for textareas */
textarea::-webkit-scrollbar {
  width: 6px;
}
textarea::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}
textarea::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}
textarea::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
