<template>
  <div class="space-y-6 animate-fade-in-up">
    <div class="p-4 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm">
      <div class="flex items-center justify-between mb-2">
        <h3 class="font-medium flex items-center space-x-2">
          <span>Export Data</span>
          <span v-if="selectedType === 'tpm'" class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-500 text-white">
            TPM
          </span>
        </h3>
      </div>
      <div class="space-y-4">
        <div>
          <label class="block text-sm mb-1 dark:text-gray-300">Jenis Export</label>
          <select v-model="selectedType" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="daily">📅 Daily Check</option>
            <option value="tpm">🔧 TPM (Total Preventive Maintenance)</option>
            <option value="sparepart">⚙️ Sparepart</option>
            <option value="workorder">📋 Work Order</option>
            <option value="corrective">🔧 Corrective</option>
          </select>
        </div>
        <div v-if="selectedType === 'daily'">
          <div class="mb-3">
            <label class="block text-sm mb-1 dark:text-gray-300 flex items-center space-x-2">
              <svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
              </svg>
              <span>Area Daily Check</span>
            </label>
            <select v-model="dailyArea" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100 transition-all duration-200 focus:ring-2 focus:ring-green-500 focus:border-green-500">
              <option value="">🏭 Semua Area</option>
              <option value="UTILITY">⚡ UTILITY</option>
              <option value="SPECIAL PROCESS">🔬 SPECIAL PROCESS</option>
              <option value="WWTP">💧 WWTP</option>
            </select>
            <div class="mt-2 text-xs text-gray-600 dark:text-gray-400 flex items-center space-x-1">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span>Pilih area untuk memfilter data daily check</span>
            </div>
          </div>
          <div>
            <label class="block text-sm mb-1 dark:text-gray-300">Tanggal</label>
            <input type="date" v-model="dailyDate" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100" />
          </div>
        </div>
        <div v-if="selectedType === 'tpm'" class="animate-fade-in-up">
          <label class="block text-sm mb-1 dark:text-gray-300 flex items-center space-x-2">
            <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
            </svg>
            <span>Area TPM</span>
          </label>
          <select v-model="tpmArea" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">🏭 Semua Area</option>
            <option value="UTILITY">⚡ UTILITY</option>
            <option value="SPECIAL PROCESS">🔬 SPECIAL PROCESS</option>
            <option value="WWTP">💧 WWTP</option>
          </select>
          <div class="mt-2 text-xs text-gray-600 dark:text-gray-400 flex items-center space-x-1">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <span>Pilih area untuk memfilter data TPM</span>
          </div>
        </div>
        <div v-if="selectedType === 'workorder'">
          <label class="block text-sm mb-1 dark:text-gray-300">Tipe Work Order</label>
          <select v-model="woType" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100">
            <option value="">Semua Tipe</option>
            <option value="perbaikan">Perbaikan</option>
            <option value="improvement">Improvement</option>
          </select>
        </div>
        <div class="flex space-x-3">
          <button v-ripple
                  @click="loadPreviewData"
                  :disabled="!canGenerate"
                  :class="[
                    'px-6 py-3 rounded-xl text-white shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2',
                    selectedType === 'tpm'
                      ? 'bg-blue-500 hover:bg-blue-600'
                      : 'bg-gradient-to-r from-[#34a853] to-[#2e7d32] hover:from-[#2e7d32] hover:to-[#1b5e20]'
                  ]">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
            </svg>
            <span>{{ selectedType === 'tpm' ? 'Preview TPM Data' : 'Preview Data' }}</span>
          </button>
          <button v-ripple
                  @click="generateExport"
                  :disabled="!canGenerate"
                  :class="[
                    'px-6 py-3 rounded-xl text-white shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2',
                    selectedType === 'tpm'
                      ? 'bg-blue-500 hover:bg-blue-600'
                      : 'bg-gradient-to-r from-[#1a73e8] to-[#0d47a1] hover:from-[#1765cc] hover:to-[#0d47a1]'
                  ]">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <span>{{ selectedType === 'tpm' ? 'Export TPM Data' : 'Generate Export' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Summary Statistics -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div class="p-4 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-blue-100 text-sm">Total Exports</p>
            <p class="text-2xl font-bold">{{ exports.length }}</p>
          </div>
          <svg class="w-8 h-8 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
        </div>
      </div>
      <div class="p-4 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-green-100 text-sm">Today's Exports</p>
            <p class="text-2xl font-bold">{{ getTodaysExports() }}</p>
          </div>
          <svg class="w-8 h-8 text-green-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
        </div>
      </div>
      <div class="p-4 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-purple-100 text-sm">Data Types</p>
            <p class="text-2xl font-bold">{{ getUniqueTypes() }}</p>
          </div>
          <svg class="w-8 h-8 text-purple-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
          </svg>
        </div>
      </div>
      <div class="p-4 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-orange-100 text-sm">Avg Size</p>
            <p class="text-2xl font-bold">{{ getAverageSize() }}</p>
          </div>
          <svg class="w-8 h-8 text-orange-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-9 0V1m10 3V1m0 3l1 1v16a2 2 0 01-2 2H6a2 2 0 01-2-2V5l1-1z"></path>
          </svg>
        </div>
      </div>
    </div>

    <!-- Export History -->
    <div class="p-4 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-medium flex items-center space-x-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          <span>Riwayat Export</span>
        </h3>
        <button v-ripple class="px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#262626] flex items-center space-x-1" @click="refreshExports">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
          <span>Refresh</span>
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead>
            <tr class="bg-[#f8f9fa] dark:bg-[#1e1e1e] dark:text-gray-200">
              <th class="border dark:border-gray-700 px-3 py-2 text-left">Jenis</th>
              <th class="border dark:border-gray-700 px-3 py-2 text-left">Tanggal</th>
              <th class="border dark:border-gray-700 px-3 py-2 text-left">Filter</th>
              <th class="border dark:border-gray-700 px-3 py-2 text-left">Dibuat</th>
              <th class="border dark:border-gray-700 px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="exports.length === 0" class="hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors duration-150">
              <td colspan="5" class="border dark:border-gray-700 px-3 py-8 text-center text-gray-500 dark:text-gray-400">
                <svg class="mx-auto h-12 w-12 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p>Belum ada export yang dibuat</p>
                <p class="text-sm mt-1">Generate export pertama Anda untuk melihat riwayat di sini</p>
              </td>
            </tr>
            <tr v-for="exp in exports" :key="exp.id" v-else class="hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors duration-150">
              <td class="border dark:border-gray-700 px-3 py-2">{{ exp.type }}</td>
              <td class="border dark:border-gray-700 px-3 py-2">{{ new Date(exp.created_at).toLocaleDateString('id-ID') }}</td>
              <td class="border dark:border-gray-700 px-3 py-2">{{ exp.filter || '-' }}</td>
              <td class="border dark:border-gray-700 px-3 py-2">{{ exp.created_by }}</td>
              <td class="border dark:border-gray-700 px-3 py-2 text-right">
                <a :href="`/api/export/${exp.id}/download`" target="_blank" class="px-3 py-1 rounded bg-green-500 text-white text-sm hover:bg-green-600">Download</a>
                <button v-ripple @click="editing = exp" class="ml-2 px-3 py-1 rounded bg-blue-500 text-white text-sm hover:bg-blue-600">Edit</button>
                <button v-ripple @click="deleteExport(exp.id)" class="ml-2 px-3 py-1 rounded bg-red-500 text-white text-sm hover:bg-red-600">Hapus</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Edit modal using reusable component -->
    <Modal v-model="editing" title="Edit Export">
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1 dark:text-gray-300">Nama Export</label>
          <input v-model="editingName" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8]" placeholder="Nama file export" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1 dark:text-gray-300">Deskripsi</label>
          <textarea v-model="editingDescription" rows="3" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8]" placeholder="Opsional"></textarea>
        </div>
      </div>
      <template #footer>
        <div class="flex justify-end space-x-3">
          <button type="button" @click="editing = null" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">Batal</button>
          <button type="button" v-ripple @click="saveEdit" :disabled="!editingName.trim()" class="px-4 py-2 rounded-lg bg-gradient-to-r from-[#1a73e8] to-[#0d47a1] hover:from-[#1765cc] hover:to-[#0d47a1] text-white shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">Simpan</button>
        </div>
      </template>
    </Modal>

    <!-- Preview modal -->
    <Modal v-model="previewing" title="Preview Data" size="large">
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h4 class="font-medium flex items-center space-x-2">
            <span>{{ previewTitle }}</span>
            <span v-if="selectedType === 'tpm'" class="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">
              TPM Data
            </span>
          </h4>
          <div class="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            <span>Total Records: {{ previewData.length }}</span>
          </div>
        </div>

        <!-- TPM Statistics -->
        <div v-if="selectedType === 'tpm' && !isLoadingPreview" class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div class="bg-blue-500 text-white p-3 rounded-lg text-center">
            <div class="text-lg font-bold">{{ tpmStats.totalTasks }}</div>
            <div class="text-xs opacity-90">Total Tasks</div>
          </div>
          <div class="bg-green-500 text-white p-3 rounded-lg text-center">
            <div class="text-lg font-bold">{{ tpmStats.completedTasks }}</div>
            <div class="text-xs opacity-90">Completed</div>
          </div>
          <div class="bg-orange-500 text-white p-3 rounded-lg text-center">
            <div class="text-lg font-bold">{{ tpmStats.pendingApprovals }}</div>
            <div class="text-xs opacity-90">Pending</div>
          </div>
          <div class="bg-purple-500 text-white p-3 rounded-lg text-center">
            <div class="text-lg font-bold">{{ tpmStats.technicians }}</div>
            <div class="text-xs opacity-90">Technicians</div>
          </div>
        </div>

        <!-- Loading state -->
        <div v-if="isLoadingPreview" class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span class="ml-2 text-gray-600 dark:text-gray-400">Loading preview...</span>
        </div>

        <div v-if="previewData.length > 0" class="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div class="overflow-x-auto max-h-96">
            <table class="min-w-full text-sm">
              <thead class="bg-gray-50 dark:bg-[#1e1e1e] sticky top-0">
                <tr>
                  <th v-for="header in previewHeaders" :key="header" class="border-b border-gray-200 dark:border-gray-700 px-3 py-2 text-left font-medium text-gray-900 dark:text-gray-100">
                    {{ header.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in previewData.slice(0, 10)"
                    :key="index"
                    class="hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors duration-200">
                  <td v-for="header in previewHeaders"
                      :key="header"
                      class="border-b border-gray-200 dark:border-gray-700 px-3 py-2 text-gray-700 dark:text-gray-300">
                    {{ formatPreviewValue(row[header]) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="previewData.length > 10" class="px-3 py-2 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 text-sm text-gray-600 dark:text-gray-400 text-center border-t border-gray-200 dark:border-gray-700">
            <span class="flex items-center justify-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span>Showing first 10 of {{ previewData.length }} records</span>
            </span>
          </div>
        </div>

        <div v-else class="text-center py-8 text-gray-500 dark:text-gray-400">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p class="mt-2">No data available for preview</p>
        </div>
      </div>
      <template #footer>
        <div class="flex justify-between items-center w-full">
          <div v-if="selectedType === 'tpm' && !isLoadingPreview" class="text-sm text-gray-600 dark:text-gray-400">
            Completed: {{ tpmStats.completedTasks }} | Pending: {{ tpmStats.pendingApprovals }} | Technicians: {{ tpmStats.technicians }}
          </div>
          <div class="flex space-x-3">
            <button type="button" @click="previewing = null" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">Tutup</button>
            <button type="button"
                    v-ripple
                    @click="generateExport"
                    :class="[
                      'px-4 py-2 rounded-lg text-white shadow-lg active:scale-95 transition-all duration-200',
                      selectedType === 'tpm'
                        ? 'bg-blue-500 hover:bg-blue-600'
                        : 'bg-gradient-to-r from-[#1a73e8] to-[#0d47a1] hover:from-[#1765cc] hover:to-[#0d47a1]'
                    ]">
              {{ selectedType === 'tpm' ? 'Export TPM Data' : 'Generate Export' }}
            </button>
          </div>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { authFetch, token } from '../lib/auth.js';
import { API_BASE as API } from '../lib/api.js';
import { showToast } from '../lib/toast.js';
import Modal from '../components/Modal.vue';

const selectedType = ref('daily');
const dailyDate = ref(new Date().toISOString().split('T')[0]);
const dailyArea = ref('');
const tpmArea = ref('');
const woType = ref('');
const editing = ref(null);
const editingName = ref('');
const editingDescription = ref('');
const exports = ref([]);
const previewing = ref(null);
const previewData = ref([]);
const previewHeaders = ref([]);
const previewTitle = ref('');
const isLoadingPreview = ref(false);
const tpmStats = ref({
  totalTasks: 0,
  completedTasks: 0,
  pendingApprovals: 0,
  technicians: 0
});

const canGenerate = computed(() => {
  if (selectedType.value === 'daily') return !!dailyDate.value;
  return true;
});

async function loadPreviewData() {
  isLoadingPreview.value = true;

  try {
    let data = [];
    let endpoint = '';

    switch (selectedType.value) {
      case 'daily':
        endpoint = `${API}/api/forms`;
        const formsRes = await authFetch(endpoint);
        if (formsRes.ok) {
          const forms = await formsRes.json();
          // Get submissions for each form
          for (const form of forms.slice(0, 3)) { // Limit to 3 forms for preview
            try {
              const subsRes = await authFetch(`${API}/api/forms/${form.id}/submissions`);
              if (subsRes.ok) {
                const submissions = await subsRes.json();
                data.push(...submissions.slice(0, 10)); // 10 submissions per form
              }
            } catch (e) {
              console.warn(`Failed to load submissions for form ${form.id}:`, e);
            }
          }
        }
        break;

      case 'tpm':
        // Load TPM tasks and approvals for better preview
        const [tasksRes, approvalsRes, techniciansRes] = await Promise.all([
          authFetch(`${API}/api/tpm/tasks`),
          authFetch(`${API}/api/tpm/approvals`),
          authFetch(`${API}/api/users?role=teknisi`)
        ]);

        if (tasksRes.ok) {
          const tasks = await tasksRes.json();
          data = tasks;
          tpmStats.value.totalTasks = tasks.length;
          tpmStats.value.completedTasks = tasks.filter(t => t.status === 'completed').length;
        }

        if (approvalsRes.ok) {
          const approvals = await approvalsRes.json();
          tpmStats.value.pendingApprovals = approvals.length;
        }

        if (techniciansRes.ok) {
          const technicians = await techniciansRes.json();
          tpmStats.value.technicians = technicians.length;
        }
        break;

      case 'sparepart':
        endpoint = `${API}/api/spareparts`;
        const spareRes = await authFetch(endpoint);
        if (spareRes.ok) {
          data = await spareRes.json();
        }
        break;

      case 'workorder':
        endpoint = `${API}/api/workorder/${woType.value || 'perbaikan'}`;
        const woRes = await authFetch(endpoint);
        if (woRes.ok) {
          data = await woRes.json();
        }
        break;

      case 'corrective':
        endpoint = `${API}/api/corrective`;
        const corrRes = await authFetch(endpoint);
        if (corrRes.ok) {
          data = await corrRes.json();
        }
        break;
    }

    previewData.value = Array.isArray(data) ? data.slice(0, 50) : [data];
    previewHeaders.value = previewData.value.length > 0 ? Object.keys(previewData.value[0] || {}) : [];
    previewTitle.value = getPreviewTitle();
    previewing.value = true;

    // Add a small delay for smooth animation
    setTimeout(() => {
      isLoadingPreview.value = false;
    }, 300);

  } catch (e) {
    console.error('Preview error:', e);
    showToast(String(e.message || e), { type: 'error' });
    isLoadingPreview.value = false;
  }
}

function getPreviewTitle() {
  switch (selectedType.value) {
    case 'daily': return `Daily Check - ${dailyDate.value}${dailyArea.value ? ` (${dailyArea.value})` : ''}`;
    case 'tpm': return `TPM Data - ${tpmArea.value || 'All Areas'}`;
    case 'sparepart': return 'Sparepart Inventory';
    case 'workorder': return `Work Orders - ${woType.value || 'All Types'}`;
    case 'corrective': return 'Corrective Maintenance';
    default: return 'Data Preview';
  }
}

function formatPreviewValue(value) {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (value instanceof Date) return value.toLocaleDateString('id-ID');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}


function getTodaysExports() {
  const today = new Date().toDateString();
  return exports.value.filter(exp => new Date(exp.created_at).toDateString() === today).length;
}

function getUniqueTypes() {
  const types = new Set(exports.value.map(exp => exp.type));
  return types.size;
}

function getAverageSize() {
  if (exports.value.length === 0) return '0';
  // This is a placeholder - in a real app you'd track file sizes
  return '~2MB';
}

async function generateExport() {
  const params = new URLSearchParams();
  params.append('type', selectedType.value);
  if (selectedType.value === 'daily') {
    params.append('date', dailyDate.value);
    if (dailyArea.value) params.append('area', dailyArea.value);
  }
  if (selectedType.value === 'tpm') params.append('area', tpmArea.value);
  if (selectedType.value === 'workorder') params.append('wo_type', woType.value);
  const url = `${API}/api/export?${params.toString()}`;
  try {
    const res = await authFetch(url, { method: 'POST' });
    if (!res.ok) throw new Error(await res.text());
    showToast('Export generated successfully');
    console.log('DataExport component mounted, calling refreshExports...');
    console.log('Current API_BASE:', API);
    console.log('Current token exists:', !!token.value);
    refreshExports();
    previewing.value = null; // Close preview modal
  } catch (e) {
    showToast(String(e.message || e), { type: 'error' });
  }
}

async function refreshExports() {
  try {
    console.log('Calling refreshExports...');
    // Add cache-busting parameter to prevent 304 responses
    const cacheBust = Date.now();
    const url = `${API}/api/export?_t=${cacheBust}`;
    console.log('Fetching from URL:', url);

    const res = await authFetch(url);
    console.log('Response status:', res.status);
    console.log('Response ok:', res.ok);

    if (res.ok) {
      const data = await res.json();
      console.log('Received data:', data);
      exports.value = data || [];
      console.log('Set exports to:', exports.value.length, 'items');
    } else {
      console.error('Failed to load exports:', res.status);
      const errorText = await res.text();
      console.error('Error response:', errorText);
      exports.value = [];
    }
  } catch (e) {
    console.error('Error loading exports:', e);
    showToast(String(e.message || e), { type: 'error' });
    exports.value = [];
  }
}

async function deleteExport(id) {
  if (!confirm('Hapus export ini?')) return;
  try {
    const res = await authFetch(`${API}/api/export/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Export dihapus');
      refreshExports();
    } else {
      throw new Error(await res.text());
    }
  } catch (e) {
    showToast(String(e.message || e), { type: 'error' });
  }
}

function startEdit(exp) {
  editing.value = exp;
  editingName.value = exp.name || '';
  editingDescription.value = exp.description || '';
}

async function saveEdit() {
  if (!editingName.value.trim()) return showToast('Nama wajib diisi', { type: 'error' });
  try {
    const res = await authFetch(`${API}/api/export/${editing.value.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editingName.value, description: editingDescription.value })
    });
    if (res.ok) {
      showToast('Export diupdate');
      editing.value = null;
      editingName.value = '';
      editingDescription.value = '';
      refreshExports();
    } else {
      throw new Error(await res.text());
    }
  } catch (e) {
    showToast(String(e.message || e), { type: 'error' });
  }
}

refreshExports();
</script>

<style scoped>
@keyframes fadeInUp {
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
  animation: fadeInUp 0.5s ease-out forwards;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.animate-pulse-slow {
  animation: pulse 2s ease-in-out infinite;
}

/* Simplified TPM styling */
.tpm-option {
  font-weight: 500;
}
</style>
