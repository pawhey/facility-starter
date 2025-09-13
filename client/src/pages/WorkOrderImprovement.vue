<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 dark:from-slate-900 dark:to-slate-800 p-4">
    <div class="max-w-6xl mx-auto space-y-6 animate-fade-in-up">
      <!-- Header -->
      <header class="text-center p-6">
        <div class="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg mb-4">
          <svg class="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M13 7h8v6h-8z"/>
            <path d="M13 12h8v6h-8z"/>
            <path d="M2 7h8v6H2z"/>
            <path d="M2 12h8v6H2z"/>
            <path d="M9 2v2H7V2H5v2H3V2H1v4h20V2h-2v2h-2V2h-2v2h-2V2z"/>
          </svg>
        </div>
        <h1 class="text-3xl md:text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
          Work Order Improvement
        </h1>
        <p class="text-slate-600 dark:text-slate-400">Kelola saran perbaikan dan optimasi proses</p>
      </header>

      <!-- Toggle between create and list -->
      <div class="flex gap-2 justify-center">
        <button
          v-ripple
          :class="mode === 'create' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'"
          class="px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:shadow-md"
          @click="mode = 'create'"
        >
          <svg class="w-5 h-5 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          Buat Baru
        </button>
        <button
          v-ripple
          :class="mode === 'list' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'"
          class="px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:shadow-md"
          @click="mode = 'list'"
        >
          <svg class="w-5 h-5 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
          </svg>
          Daftar WO
        </button>
      </div>

    <!-- Create Form -->
    <div v-if="mode === 'create'" class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-slate-200/50 dark:border-slate-700/50">
      <h3 class="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-6 flex items-center">
        <svg class="w-6 h-6 mr-3 text-emerald-500" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        Buat Work Order Improvement Baru
      </h3>

      <div class="space-y-6">
        <div>
          <label class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
            <svg class="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
            </svg>
            Deskripsi Improvement
          </label>
          <textarea
            v-model="newWo.description"
            rows="5"
            class="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-700 dark:text-slate-100 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
            placeholder="Jelaskan secara detail improvement yang diperlukan, termasuk masalah yang ada dan solusi yang diharapkan..."
          ></textarea>
        </div>

        <div>
          <label class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
            <svg class="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10,9 9,9 8,9"/>
            </svg>
            Lampiran Dokumen/Foto (opsional)
          </label>
          <div class="relative">
            <input
              type="file"
              multiple
              accept="image/*,application/pdf,.doc,.docx"
              @change="handleFiles"
              class="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-700 dark:text-slate-100 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-500 file:text-white hover:file:bg-emerald-600 transition-all duration-200"
            />
          </div>
          <div v-if="selectedFiles.length > 0" class="mt-4 space-y-3">
            <div v-for="(file, index) in selectedFiles" :key="index" class="flex items-center justify-between p-3 bg-slate-100 dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
              <div class="flex items-center space-x-3">
                <svg class="w-5 h-5 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14,2 14,8 20,8"/>
                </svg>
                <span class="text-sm text-slate-700 dark:text-slate-300 truncate">{{ file.name }}</span>
              </div>
              <button @click="removeFile(index)" class="text-red-500 hover:text-red-700 transition-colors duration-200">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div class="flex justify-end space-x-4 pt-4">
          <button
            v-ripple
            @click="mode = 'list'"
            class="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200"
          >
            Batal
          </button>
          <button
            v-ripple
            :disabled="!newWo.description.trim()"
            class="px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            @click="submitNewWo"
          >
            <svg class="w-5 h-5 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            Submit WO
          </button>
        </div>
      </div>
    </div>

    <!-- List View -->
    <div v-if="mode === 'list'">
      <!-- Filter and Controls -->
      <div class="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-slate-200/50 dark:border-slate-700/50 mb-6">
        <div class="flex flex-wrap items-end gap-4">
          <div class="min-w-0 flex-1 max-w-xs">
            <label class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
              <svg class="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/>
              </svg>
              Filter Status
            </label>
            <select
              v-model="filter.status"
              class="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 bg-white dark:bg-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
            >
              <option value="">Semua Status</option>
              <option value="submitted">Menunggu Approval</option>
              <option value="approved">Approved</option>
              <option value="in_progress">Sedang Dikerjakan</option>
              <option value="done">Selesai</option>
            </select>
          </div>
          <button
            v-ripple
            class="px-6 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white shadow-md active:scale-95 transition-all duration-200"
            @click="refreshList"
          >
            <svg class="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
            Refresh
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
        <p class="mt-4 text-slate-600 dark:text-slate-400">Memuat data...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="wos.length === 0" class="text-center py-12 bg-white/50 dark:bg-slate-800/50 rounded-xl">
        <svg class="w-16 h-16 mx-auto text-slate-400 mb-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">Belum ada Work Order</h3>
        <p class="text-slate-600 dark:text-slate-400">Buat work order improvement pertama Anda</p>
      </div>

      <!-- Work Order Cards -->
      <div v-else class="space-y-4">
        <div v-for="wo in filteredWos" :key="wo.id" class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-slate-200/50 dark:border-slate-700/50 hover:shadow-xl transition-all duration-200">
          <!-- Header with Status -->
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1 min-w-0">
              <div class="flex items-center space-x-3 mb-2">
                <svg class="w-5 h-5 text-emerald-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M13 7h8v6h-8z"/>
                  <path d="M13 12h8v6h-8z"/>
                  <path d="M2 7h8v6H2z"/>
                  <path d="M2 12h8v6H2z"/>
                  <path d="M9 2v2H7V2H5v2H3V2H1v4h20V2h-2v2h-2V2h-2v2h-2V2z"/>
                </svg>
                <h4 class="font-semibold text-lg text-slate-800 dark:text-slate-200 truncate">WO-{{ wo.id }}</h4>
              </div>
              <div class="flex items-center space-x-2 mb-3">
                <StatusBadge :status="wo.status" />
              </div>
            </div>
          </div>

          <!-- Description -->
          <div class="mb-4">
            <p class="text-slate-700 dark:text-slate-300 leading-relaxed">{{ wo.description }}</p>
          </div>

          <!-- Metadata -->
          <div class="space-y-2 mb-4 text-sm text-slate-600 dark:text-slate-400">
            <div class="flex items-center space-x-2">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              <span>Dibuat: {{ new Date(wo.submitted_at).toLocaleDateString('id-ID') }} oleh {{ wo.submitted_by }}</span>
            </div>
            <div v-if="wo.approved_at" class="flex items-center space-x-2">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>Approved: {{ new Date(wo.approved_at).toLocaleDateString('id-ID') }} oleh {{ wo.approved_by }}</span>
            </div>
          </div>
          
          <!-- Attachments -->
          <div v-if="wo.attachments && wo.attachments.length > 0" class="mb-4">
            <div class="flex items-center space-x-2 mb-2">
              <svg class="w-4 h-4 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
              </svg>
              <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Lampiran:</label>
            </div>
            <div class="flex flex-wrap gap-2">
              <a
                v-for="att in wo.attachments"
                :key="att.id"
                :href="`/uploads/work_orders/${att.filename}`"
                target="_blank"
                class="inline-flex items-center space-x-2 px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors duration-200 text-sm"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14,2 14,8 20,8"/>
                </svg>
                <span class="truncate max-w-32">{{ att.original_name }}</span>
              </a>
            </div>
          </div>

          <!-- Updates -->
          <div v-if="wo.updates && wo.updates.length > 0" class="mb-4">
            <div class="flex items-center space-x-2 mb-2">
              <svg class="w-4 h-4 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Update Progress:</label>
            </div>
            <div class="space-y-3">
              <div v-for="upd in wo.updates" :key="upd.id" class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3 border border-slate-200 dark:border-slate-600">
                <div class="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                  <span>{{ new Date(upd.updated_at).toLocaleString('id-ID') }}</span>
                  <span>•</span>
                  <span>{{ upd.updated_by }}</span>
                </div>
                <div class="text-slate-700 dark:text-slate-300">{{ upd.update_text }}</div>
              </div>
            </div>
          </div>

          <!-- Actions based on role -->
          <div class="flex flex-wrap gap-2 pt-4 border-t border-slate-200 dark:border-slate-600">
            <button
              v-if="isSupervisor && wo.status === 'submitted'"
              v-ripple
              class="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-medium shadow-md active:scale-95 transition-all duration-200"
              @click="approveWo(wo.id)"
            >
              <svg class="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Approve
            </button>
            <button
              v-if="isOperator"
              class="px-4 py-2 rounded-lg bg-slate-500 text-white text-sm font-medium cursor-not-allowed opacity-60"
              disabled
            >
              View Only
            </button>
            <button
              v-if="isTeknisi && wo.status === 'approved'"
              v-ripple
              class="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium shadow-md active:scale-95 transition-all duration-200"
              @click="startWo(wo.id)"
            >
              <svg class="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.586a1 1 0 01.707.293l.707.707A1 1 0 0012.414 11H15m-3-3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Mulai Kerja
            </button>
            <button
              v-if="isTeknisi && wo.status === 'in_progress'"
              v-ripple
              class="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium shadow-md active:scale-95 transition-all duration-200"
              @click="showUpdateModal = true; updatingWoId = wo.id"
            >
              <svg class="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
              </svg>
              Tambah Update
            </button>
            <button
              v-if="isTeknisi && wo.status === 'in_progress'"
              v-ripple
              class="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-medium shadow-md active:scale-95 transition-all duration-200"
              @click="completeWo(wo.id)"
            >
              <svg class="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Selesai
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="filteredWos.length > 0 && totalWoPages > 1" class="flex justify-center items-center gap-2 mt-8">
      <div class="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-slate-200/50 dark:border-slate-700/50">
        <div class="flex items-center space-x-4">
          <button
            v-ripple
            @click="woPage = Math.max(0, woPage - 1)"
            :disabled="woPage === 0"
            class="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M15 18l-6-6 6-6"/>
            </svg>
          </button>
          <span class="text-sm font-medium text-slate-700 dark:text-slate-300 px-4 py-2 bg-slate-50 dark:bg-slate-700 rounded-lg">
            Halaman {{ woPage + 1 }} dari {{ totalWoPages }}
          </span>
          <button
            v-ripple
            @click="woPage = Math.min(totalWoPages - 1, woPage + 1)"
            :disabled="woPage >= totalWoPages - 1"
            class="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Update Modal using reusable component -->
    <Modal v-model="showUpdateModal" title="Tambah Update">
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1 dark:text-gray-300">Update Text</label>
        <textarea v-model="updateText" rows="3" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 resize-none focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8]" placeholder="Deskripsikan progress..."></textarea>
      </div>
      <template #footer>
        <div class="flex justify-end space-x-3">
          <button type="button" @click="closeUpdateModal" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">Batal</button>
          <button type="button" v-ripple @click="confirmAddUpdate" :disabled="!updateText.trim()" class="px-4 py-2 rounded-lg bg-gradient-to-r from-[#1a73e8] to-[#0d47a1] hover:from-[#1765cc] hover:to-[#0d47a1] text-white shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">Simpan</button>
        </div>
      </template>
    </Modal>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { authFetch, currentUser } from '../lib/auth.js';
import { API_BASE as API } from '../lib/api.js';
import { showToast } from '../lib/toast.js';
import StatusBadge from '../components/StatusBadge.vue';
import Modal from '../components/Modal.vue';

const mode = ref('list'); // 'create' or 'list'
const wos = ref([]);
const loading = ref(false);
const filter = ref({ status: '' });
const woPage = ref(0);
const newWo = ref({ description: '' });
const selectedFiles = ref([]);
const showUpdateModal = ref(false);
const updatingWoId = ref(null);
const updateText = ref('');

const isAdmin = computed(() => currentUser.value?.role === 'admin');
const isSupervisor = computed(() => ['admin', 'supervisor'].includes(currentUser.value?.role));
const isTeknisi = computed(() => currentUser.value?.role === 'teknisi');
const isOperator = computed(() => currentUser.value?.role === 'operator');

const filteredWos = computed(() => {
  const pageSize = 10;
  const start = woPage.value * pageSize;
  const end = start + pageSize;
  const filtered = wos.value.filter(wo => !filter.value.status || wo.status === filter.value.status);
  return filtered.slice(start, end);
});

const totalWoPages = computed(() => {
  const pageSize = 10;
  const totalItems = wos.value.filter(wo => !filter.value.status || wo.status === filter.value.status).length;
  return Math.ceil(totalItems / pageSize);
});

async function refreshList() {
  loading.value = true;
  try {
    const res = await authFetch(`${API}/api/workorder/improvement`);
    if (res.ok) {
      const data = await res.json();
      wos.value = data.data || [];
      wos.value.forEach(wo => {
        if (wo.id) {
          // Fetch details for each WO to get attachments and updates
          fetchWoDetails(wo.id).then(details => {
            Object.assign(wo, details);
          });
        }
      });
    }
  } catch (e) {
    showToast('Gagal memuat data', { type: 'error' });
  } finally {
    loading.value = false;
  }
}

async function fetchWoDetails(id) {
  const res = await authFetch(`${API}/api/workorder/${id}`);
  if (res.ok) {
    return await res.json();
  }
  return {};
}

function handleFiles(e) {
  selectedFiles.value = Array.from(e.target.files);
}

function removeFile(index) {
  selectedFiles.value.splice(index, 1);
}

async function submitNewWo() {
  if (!newWo.value.description.trim()) {
    showToast('Deskripsi wajib diisi', { type: 'error' });
    return;
  }
  const formData = new FormData();
  formData.append('type', 'improvement');
  formData.append('description', newWo.value.description);
  selectedFiles.value.forEach(file => {
    formData.append('attachments', file);
  });

  try {
    const res = await authFetch(`${API}/api/workorder`, {
      method: 'POST',
      body: formData
    });
    if (res.ok) {
      showToast('WO berhasil disubmit', { type: 'success' });
      newWo.value.description = '';
      selectedFiles.value = [];
      if (mode.value === 'create') mode.value = 'list';
      refreshList();
    } else {
      showToast('Gagal submit', { type: 'error' });
    }
  } catch (e) {
    showToast('Error', { type: 'error' });
  }
}

async function approveWo(id) {
  if (!confirm('Approve WO ini?')) return;
  try {
    const res = await authFetch(`${API}/api/workorder/${id}/approve`, { method: 'POST' });
    if (res.ok) {
      showToast('Approved', { type: 'success' });
      refreshList();
    }
  } catch (e) {
    showToast('Gagal approve', { type: 'error' });
  }
}

async function startWo(id) {
  if (!confirm('Mulai kerjakan WO ini?')) return;
  try {
    const res = await authFetch(`${API}/api/workorder/${id}/start`, { method: 'POST' });
    if (res.ok) {
      showToast('WO dimulai', { type: 'success' });
      refreshList();
    }
  } catch (e) {
    showToast('Gagal start', { type: 'error' });
  }
}

async function completeWo(id) {
  if (!confirm('Selesai kerjakan WO ini?')) return;
  try {
    const res = await authFetch(`${API}/api/workorder/${id}/complete`, { method: 'POST' });
    if (res.ok) {
      showToast('WO selesai', { type: 'success' });
      refreshList();
    }
  } catch (e) {
    showToast('Gagal complete', { type: 'error' });
  }
}

function closeUpdateModal() {
  // Reset state modal dengan lebih baik
  showUpdateModal.value = false;
  updatingWoId.value = null;
  updateText.value = '';
  // Reset form state
  newWo.value.description = '';
  selectedFiles.value = [];
}

async function confirmAddUpdate() {
  if (!updateText.value.trim()) return;
  try {
    const res = await authFetch(`${API}/api/workorder/${updatingWoId.value}/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ update_text: updateText.value })
    });
    if (res.ok) {
      showToast('Update ditambahkan', { type: 'success' });
      closeUpdateModal();
      refreshList();
    }
  } catch (e) {
    showToast('Gagal tambah update', { type: 'error' });
  }
}

onMounted(() => {
  if (mode.value === 'list') refreshList();
});
</script>

<style scoped>
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fade-in-up 0.6s ease-out;
}
</style>
