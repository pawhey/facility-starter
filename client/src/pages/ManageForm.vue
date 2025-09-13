<template>
  <div class="space-y-6">
    <div class="flex gap-3 mb-6">
      <button v-ripple :class="tabBtn('daily')" @click="switchType('daily')" class="group relative overflow-hidden">
        <span class="relative z-10 flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          Daily Check
        </span>
        <div class="absolute inset-0 bg-gradient-to-r from-blue-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </button>
      <button v-ripple :class="tabBtn('tpm')" @click="switchType('tpm')" class="group relative overflow-hidden">
        <span class="relative z-10 flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
          </svg>
          TPM
        </span>
        <div class="absolute inset-0 bg-gradient-to-r from-purple-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </button>
    </div>
    
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
     <div class="md:col-span-1 animate-fade-in-up">
       <div class="flex items-center justify-between mb-4">
         <h2 class="text-xl font-bold dark:text-gray-200 flex items-center gap-2">
           <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
           </svg>
           Daftar Form
         </h2>
       </div>
       <div class="mb-4">
         <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Filter by Area</label>
         <select v-model="filterType" @change="onFilterChange" class="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
           <option value="all">All</option>
           <option value="daily">Daily Check</option>
           <option value="tpm">TPM</option>
         </select>
       </div>
       <div class="flex gap-2 mb-4">
         <button v-ripple :disabled="selectedForms.length === 0" class="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-sm font-medium flex items-center gap-2" @click="editSelected">
           <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
           </svg>
           Edit
         </button>
         <button v-ripple :disabled="selectedForms.length === 0" class="px-4 py-2 rounded-lg bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 text-sm font-medium flex items-center gap-2" @click="deleteSelected">
           <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
           </svg>
           Delete
         </button>
       </div>
      <div class="space-y-3">
        <div v-for="(f, index) in paginatedForms" :key="f.id"
             class="group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 animate-fade-in-up"
             :style="{ animationDelay: `${((currentPage - 1) * itemsPerPage + index) * 0.1}s` }">
          <div class="p-4">
            <div class="flex items-center mb-3">
              <input type="checkbox" :id="'select-' + f.id" v-model="selectedForms" :value="f.id" class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
              <label :for="'select-' + f.id" class="ml-2 text-sm font-medium text-gray-900 dark:text-gray-100">Select</label>
            </div>
            <div class="flex items-start justify-between mb-3">
              <div class="flex-1 min-w-0">
                <h3 class="font-semibold text-gray-900 dark:text-gray-100 truncate">{{ f.name }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ f.description || 'Tidak ada deskripsi' }}</p>
              </div>
              <div class="flex-shrink-0 ml-2 flex gap-1">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="f.type === 'daily' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'">
                  {{ f.type.toUpperCase() }}
                </span>
                <span v-ripple @click="navigateToDashboard(f)" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer hover:scale-105 transition-transform bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  {{ f.area }}
                </span>
              </div>
            </div>
            <div class="flex gap-2">
              <button v-ripple class="flex-1 px-3 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-sm font-medium flex items-center justify-center gap-1" @click="emit('select-form', f.id)">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                </svg>
                Pilih
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="flex items-center justify-between mt-4">
        <div class="text-sm text-gray-700 dark:text-gray-300">
          Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, localForms.length) }} of {{ localForms.length }} forms
        </div>
        <div class="flex gap-2">
          <button v-ripple :disabled="currentPage === 1" class="px-3 py-2 rounded-lg bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 text-sm font-medium" @click="prevPage">
            Previous
          </button>
          <button v-ripple :disabled="currentPage === totalPages" class="px-3 py-2 rounded-lg bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 text-sm font-medium" @click="nextPage">
            Next
          </button>
        </div>
      </div>
       <button v-ripple class="mt-4 w-full px-4 py-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 font-medium" @click="newForm">
         <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
         </svg>
         Form Baru
       </button>
    </div>

        <div class="md:col-span-2 space-y-6 animate-fade-in-up">
      <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div class="flex items-center gap-2 mb-4">
          <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Informasi Form</h3>
        </div>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300 flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
              </svg>
              Nama Form
            </label>
            <input v-model="draft.name" class="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-gray-700 dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 dark:placeholder-gray-500 transition-colors duration-200" placeholder="Masukkan nama form" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300 flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path>
              </svg>
              Deskripsi
            </label>
            <input v-model="draft.description" class="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-gray-700 dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 dark:placeholder-gray-500 transition-colors duration-200" placeholder="Deskripsi form (opsional)" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300 flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
              </svg>
              Area
            </label>
            <select v-model="draft.area" class="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-gray-700 dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="UTILITY">UTILITY</option>
              <option value="SPECIAL PROCESS">SPECIAL PROCESS</option>
              <option value="WWTP">WWTP</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Jadwal Preventive khusus TPM -->
      <div v-if="draft.type==='tpm'" class="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-700 shadow-sm">
        <div class="flex items-center gap-2 mb-4">
          <svg class="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          <h4 class="text-lg font-semibold text-purple-900 dark:text-purple-100">Jadwal Preventive (TPM)</h4>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <label v-for="s in scheduleChoices" :key="s" class="inline-flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-600 hover:bg-purple-50 dark:hover:bg-purple-800/50 transition-colors duration-200 cursor-pointer">
            <input type="checkbox" v-model="draft.schedule_options" :value="s" class="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500 dark:focus:ring-purple-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"/>
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ s }}</span>
          </label>
        </div>
        <div class="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
          <div class="flex items-start gap-2">
            <svg class="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <p class="text-xs text-blue-700 dark:text-blue-300">Kosongkan untuk menggunakan default semua opsi jadwal.</p>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center gap-2">
            <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
            </svg>
            <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Field Management</h3>
          </div>
          <div class="flex gap-3">
            <input id="tplFile" type="file" accept="application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,.xlsx,.json,.csv" class="hidden" @change="onChooseTemplate" />
            <button v-ripple class="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-sm font-medium flex items-center gap-2" @click="triggerTemplate">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
              </svg>
              Import Template
            </button>
            <button v-ripple class="px-4 py-2 rounded-lg bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 text-sm font-medium flex items-center gap-2" @click="addField">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
              </svg>
              Tambah Field
            </button>
          </div>
        </div>

      <div class="space-y-3">
        <div v-for="(f,idx) in draft.fields" :key="idx" class="p-3 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm transition hover:shadow-md">
          <div class="grid md:grid-cols-2 gap-3">
            <div>
              <label class="block text-sm mb-1 dark:text-gray-300">Label</label>
              <input v-model="f.label" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] placeholder-gray-400 dark:placeholder-gray-500" placeholder="Contoh: Tekanan Oli"/>
            </div>
            <div>
              <label class="block text-sm mb-1 dark:text-gray-300">Tipe</label>
              <select v-model="f.type" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8]">
                <option value="text">Text</option>
                <option value="number">Number</option>
                <option value="boolean">Boolean</option>
                <option value="date">Date</option>
                <option value="time">Time</option>
                <option value="select">Select</option>
                <option value="textarea">Textarea</option>
              </select>
            </div>

            <div>
              <label class="block text-sm mb-1 dark:text-gray-300">Unit</label>
              <input v-model="f.unit" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] placeholder-gray-400 dark:placeholder-gray-500" placeholder="bar, C, ..."/>
            </div>
            <div class="flex items-center gap-2 mt-6">
              <input type="checkbox" v-model="f.required" :id="'req-'+idx"/>
              <label class="dark:text-gray-300" :for="'req-'+idx">Wajib</label>
            </div>
          </div>

          <div v-if="f.type==='number'" class="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm mb-1 dark:text-gray-300">Min</label>
              <input type="number" v-model.number="f.min" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] placeholder-gray-400 dark:placeholder-gray-500" />
            </div>
            <div>
              <label class="block text-sm mb-1 dark:text-gray-300">Max</label>
              <input type="number" v-model.number="f.max" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] placeholder-gray-400 dark:placeholder-gray-500" />
            </div>
          </div>

          <div v-if="f.type==='select'" class="mt-3">
            <label class="block text-sm mb-1 dark:text-gray-300">Pilihan (pisahkan dengan koma)</label>
            <input v-model="f._optionsStr" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] placeholder-gray-400 dark:placeholder-gray-500" placeholder="OK, NG, Maintenance"/>
          </div>

          <div class="mt-3 flex justify-between">
            <button v-ripple @click="removeField(idx)" class="px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-[#262626] active:scale-95">Hapus</button>
            <span class="text-xs text-gray-500 dark:text-gray-400">Key: {{ displayKey(f) }}</span>
          </div>
        </div>
      </div>
      </div>

      <div class="mt-8 flex gap-4">
        <button v-ripple @click="saveForm" class="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 font-medium flex items-center justify-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
          </svg>
          Simpan Form
        </button>
        <button v-ripple @click="newForm" class="px-6 py-3 rounded-xl bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 font-medium flex items-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
          Bersihkan
        </button>
      </div>
    </div>
  </div>
    <!-- TPM Assignment Management -->
    <div class="mt-8 p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-200 dark:border-indigo-700 shadow-lg">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center gap-2">
          <svg class="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
          </svg>
          <h3 class="text-xl font-semibold text-indigo-900 dark:text-indigo-100">Penugasan TPM (Teknisi)</h3>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-3">
        <div>
          <label class="block text-sm mb-1">Teknisi</label>
          <select v-model.number="assign.user_id" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#121212]">
            <option :value="null">- Pilih -</option>
            <option v-for="t in technicians" :key="t.id" :value="t.id">{{ t.username }} ({{ t.area||'-' }})</option>
          </select>
        </div>
        <div>
          <label class="block text-sm mb-1">Area</label>
          <select v-model="assign.area" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#121212]" @change="loadMachines">
            <option value="UTILITY">UTILITY</option>
            <option value="SPECIAL PROCESS">SPECIAL PROCESS</option>
            <option value="WWTP">WWTP</option>
          </select>
        </div>
        <div>
          <label class="block text-sm mb-1">Mesin</label>
          <select v-model.number="assign.machine_id" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#121212]">
            <option :value="null">- Pilih -</option>
            <option v-for="m in machines" :key="m.id" :value="m.id">{{ m.name }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm mb-1">Form TPM</label>
          <select v-model.number="assign.form_id" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#121212]" @change="updateScheduleChoices">
            <option :value="null">- Pilih -</option>
            <option v-for="f in tpmForms" :key="f.id" :value="f.id">{{ formLabel(f) }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm mb-1">Jadwal</label>
          <select v-model="assign.schedule" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#121212]">
            <option value="">- Pilih -</option>
            <option v-for="s in scheduleChoices" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm mb-1">Target</label>
          <input type="date" v-model="assign.target_date" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#121212]"/>
        </div>
      </div>
      <div class="flex justify-between items-center mt-6">
        <div class="flex items-center gap-2 text-sm text-indigo-700 dark:text-indigo-300">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          Export daftar penugasan ke Excel untuk pelaporan.
        </div>
        <div class="flex flex-col sm:flex-row gap-3">
          <button v-ripple class="px-4 py-2 rounded-lg bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 font-medium flex items-center justify-center gap-2" @click="exportAssignments">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            Export Excel
          </button>
          <button v-ripple class="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 font-medium flex items-center justify-center gap-2" @click="addAssignment">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
            </svg>
            Tambah Penugasan
          </button>
        </div>
      </div>

      <div class="mt-6 overflow-hidden rounded-xl border border-indigo-200 dark:border-indigo-700 shadow-sm">
        <table class="min-w-full text-sm">
          <thead>
            <tr class="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
              <th class="border-b border-indigo-300 dark:border-indigo-600 px-4 py-3 text-left font-semibold">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                  </svg>
                  Teknisi
                </div>
              </th>
              <th class="border-b border-indigo-300 dark:border-indigo-600 px-4 py-3 text-left font-semibold">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                  </svg>
                  Area
                </div>
              </th>
              <th class="border-b border-indigo-300 dark:border-indigo-600 px-4 py-3 text-left font-semibold">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  </svg>
                  Mesin
                </div>
              </th>
              <th class="border-b border-indigo-300 dark:border-indigo-600 px-4 py-3 text-left font-semibold">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  Form
                </div>
              </th>
              <th class="border-b border-indigo-300 dark:border-indigo-600 px-4 py-3 text-left font-semibold">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                  Jadwal
                </div>
              </th>
              <th class="border-b border-indigo-300 dark:border-indigo-600 px-4 py-3 text-left font-semibold">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  Target
                </div>
              </th>
              <th class="border-b border-indigo-300 dark:border-indigo-600 px-4 py-3 text-left font-semibold">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  Status
                </div>
              </th>
              <th class="border-b border-indigo-300 dark:border-indigo-600 px-4 py-3 text-center font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(a, index) in assignments" :key="a.id" :class="index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-indigo-50/50 dark:bg-indigo-900/10'" class="hover:bg-indigo-100/50 dark:hover:bg-indigo-800/30 transition-colors duration-200">
              <td class="border-b border-indigo-200 dark:border-indigo-700 px-4 py-3 text-gray-900 dark:text-gray-100">{{ a.username }}</td>
              <td class="border-b border-indigo-200 dark:border-indigo-700 px-4 py-3 text-gray-900 dark:text-gray-100">{{ a.area }}</td>
              <td class="border-b border-indigo-200 dark:border-indigo-700 px-4 py-3 text-gray-900 dark:text-gray-100">{{ a.machine_name }}</td>
              <td class="border-b border-indigo-200 dark:border-indigo-700 px-4 py-3 text-gray-900 dark:text-gray-100">{{ a.form_name }}</td>
              <td class="border-b border-indigo-200 dark:border-indigo-700 px-4 py-3 text-gray-900 dark:text-gray-100">{{ a.schedule }}</td>
              <td class="border-b border-indigo-200 dark:border-indigo-700 px-4 py-3 text-gray-900 dark:text-gray-100">{{ a.target_date || '-' }}</td>
              <td class="border-b border-indigo-200 dark:border-indigo-700 px-4 py-3">
                <StatusBadge :status="a.status" kind="tpm" />
              </td>
              <td class="border-b border-indigo-200 dark:border-indigo-700 px-4 py-3 text-center">
                <button v-ripple class="px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-800/30 hover:border-red-300 dark:hover:border-red-600 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 text-sm font-medium flex items-center gap-1 mx-auto" @click="removeAssignment(a)">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                  </svg>
                  Hapus
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted, onUnmounted } from 'vue';
import { authFetch } from '../lib/auth.js';
import { API_BASE as API } from '../lib/api.js';
import { subscribe } from '../lib/events.js';
import PageHeader from '../components/PageHeader.vue';
import StatusBadge from '../components/StatusBadge.vue';

const props = defineProps({
  forms: { type: Array, default: () => [] }
});
const emit = defineEmits(['refresh-forms','select-form','navigate-to-dashboard']);

// API base imported from lib/api.js
const draft = reactive({ id: null, name: '', description: '', type: 'daily', area: 'UTILITY', fields: [], schedule_options: [] });
const scheduleChoices = ['Weekly','Monthly','Quarterly','Semi Annually','Annually'];
const typeTab = ref('daily');
const filterType = ref('all');
const localForms = ref([]);
const currentPage = ref(1);
const itemsPerPage = 10;
const selectedForms = ref([]);
const paginatedForms = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return localForms.value.slice(start, end);
});
const totalPages = computed(() => Math.ceil(localForms.value.length / itemsPerPage));
function tabBtn(name){
  const baseClasses = 'px-4 py-2 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2';
  const activeClasses = typeTab.value===name
    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg ring-blue-300'
    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:shadow-md ring-gray-300';
  return `${baseClasses} ${activeClasses}`;
}
function switchType(t){ typeTab.value=t; draft.type=t; filterType.value = t; refreshFormsByType(); }
async function refreshFormsByType(){
  let url = `${API}/api/forms`;
  if (filterType.value !== 'all') url += `?type=${filterType.value}`;
  const res = await authFetch(url);
  if (res.ok) localForms.value = await res.json();
  currentPage.value = 1;
  selectedForms.value = [];
}

function onFilterChange() {
  refreshFormsByType();
}

function newForm(){ draft.id=null; draft.name=''; draft.description=''; draft.area='UTILITY'; draft.fields=[]; draft.schedule_options=[]; }
function presetName(name){ draft.id=null; draft.type = typeTab.value; draft.name = name; draft.description=''; draft.fields=[]; draft.schedule_options=[]; }
function addField(){ draft.fields.push({ label:'', type:'text', required:false, unit:'', min:null, max:null, order_index: draft.fields.length, _optionsStr:'' }); }
function removeField(i){ draft.fields.splice(i,1); }
function displayKey(f){ const slug = (s) => s?.toLowerCase()?.replace(/[^a-z0-9]+/g,'_')?.replace(/^_|_$/g,'') || 'field'; return f.field_key || slug(f.label); }

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++;
}

function prevPage() {
  if (currentPage.value > 1) currentPage.value--;
}

function goToPage(page) {
  if (page >= 1 && page <= totalPages.value) currentPage.value = page;
}

function navigateToDashboard(f) {
  emit('navigate-to-dashboard', f.type);
}

async function deleteSelected() {
  if (selectedForms.value.length === 0) return;
  if (!confirm(`Hapus ${selectedForms.value.length} form terpilih?`)) return;
  for (const id of selectedForms.value) {
    const res = await authFetch(`${API}/api/forms/${id}`, { method:'DELETE' });
    if (!res.ok) {
      showToast(await res.text(), { type:'error' });
      return;
    }
  }
  selectedForms.value = [];
  await refreshFormsByType();
  showToast('Form terpilih dihapus');
}

function editSelected() {
  if (selectedForms.value.length === 0) return;
  const id = selectedForms.value[0];
  const f = localForms.value.find(form => form.id === id);
  if (f) editExisting(f);
}

import { showToast } from '../lib/toast.js';

async function editExisting(f){
  const res = await authFetch(`${API}/api/forms/${f.id}`); if(!res.ok) return showToast(await res.text(), {type: 'error'});
  const full = await res.json();
  draft.id = full.id; draft.name = full.name; draft.description = full.description; draft.type = full.type || typeTab.value; draft.area = full.area || 'UTILITY';
  draft.schedule_options = Array.isArray(full.schedule_options) ? full.schedule_options.slice() : [];
  draft.fields = (full.fields||[]).map(x => ({ ...x, _optionsStr: x.options? JSON.parse(x.options).join(', '): '' }));
}

async function saveForm(){
  if (!draft.name.trim()) return showToast('Nama form wajib diisi', {type: 'error'});
  const payload = {
    id: draft.id, name: draft.name, description: draft.description, type: draft.type || typeTab.value, area: draft.area || 'UTILITY',
    schedule_options: (Array.isArray(draft.schedule_options) && draft.schedule_options.length>0) ? draft.schedule_options : undefined,
    fields: draft.fields.map((f, i) => ({
      field_key: f.field_key || displayKey(f),
      label: f.label || displayKey(f),
      type: f.type || 'text',
      required: !!f.required,
      unit: f.unit || null,
      min: (f.min ?? null), max: (f.max ?? null),
      order_index: Number.isFinite(f.order_index) ? f.order_index : i,
      options: (f.type==='select' ? (f._optionsStr?.split(',').map(s=>s.trim()).filter(Boolean) || []) : null)
    }))
  };
  if (payload.id == null) delete payload.id;
  const res = await authFetch(`${API}/api/forms`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
  if (!res.ok) return showToast(await res.text(), { type:'error' });
  // keep user in Manage view; don't auto-navigate to the saved form
  await refreshFormsByType();
  showToast('Form tersimpan');
}

// expose newForm to parent
defineExpose({ newForm });

async function deleteForm(f){
  if (!confirm(`Hapus form "${f.name}" beserta datanya?`)) return;
  const res = await authFetch(`${API}/api/forms/${f.id}`, { method:'DELETE' });
  if (!res.ok) return showToast(await res.text(), { type:'error' });
  if (draft.id === f.id) newForm();
  await refreshFormsByType();
  emit('select-form', '');
  showToast('Form dihapus');
}

let unsubs = [];
onMounted(() => {
  refreshFormsByType();
  unsubs = [
    subscribe('form_saved', () => refreshFormsByType()),
    subscribe('form_deleted', () => refreshFormsByType()),
  ];
});
onUnmounted(() => { unsubs.forEach(fn => fn()); unsubs = []; });

function triggerTemplate(){ const el = document.getElementById('tplFile'); if (el) el.click(); }
async function onChooseTemplate(ev){
  const file = ev?.target?.files?.[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const res = await authFetch(`${API}/api/forms/import-template`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ file: reader.result }) });
      if (!res.ok) throw new Error(await res.text());
      const tpl = await res.json();
      // Merge into draft: keep current type, name if empty then use tpl.name
      draft.name = draft.name || tpl.name || draft.name;
      draft.description = draft.description || tpl.description || draft.description;
      const fields = (tpl.fields || []).map((f, i) => ({
        label: f.label || '',
        type: f.type || 'text',
        required: !!f.required,
        unit: f.unit || '',
        min: f.min ?? null,
        max: f.max ?? null,
        order_index: Number.isFinite(f.order_index) ? f.order_index : i,
        _optionsStr: Array.isArray(f.options) ? f.options.join(', ') : ''
      }));
      draft.fields = fields;
      showToast('Template refreshed');
    } catch (e) {
      let errorMsg = String(e?.message || e);
      if (errorMsg.includes('Invalid JSON template')) {
        errorMsg = 'Invalid JSON file. Please check the template format.';
      } else if (errorMsg.includes('Failed to parse Excel/CSV template')) {
        errorMsg = 'Failed to parse Excel or CSV file. Ensure it has the correct structure with a "label" column.';
      } else if (errorMsg.includes('Header row') || errorMsg.includes('Label column not found')) {
        errorMsg = 'Template missing required "label" column. Try using "label", "field name", or "name" as header.';
      } else if (errorMsg.includes('No worksheet found')) {
        errorMsg = 'No data found in the file.';
      } else if (errorMsg.includes('Unsupported template format')) {
        errorMsg = 'Unsupported file format. Use JSON, Excel (.xlsx), or CSV.';
      }
      showToast(errorMsg, { type: 'error' });
    }
  };
  reader.readAsDataURL(file);
}

// TPM assignment state
const technicians = ref([]);
async function refreshTechnicians() {
  const res = await authFetch(`${API}/api/users`);
  if (res.ok) {
    const allUsers = await res.json();
    technicians.value = allUsers.filter(u => u.role === 'teknisi');
  }
}
const tpmForms = ref([]);
async function refreshForms(){
  try{
    const res = await authFetch(`${API}/api/forms?type=tpm`);
    if (res.ok) tpmForms.value = await res.json();
  } catch {}
}
const machines = ref([]);
async function refreshMachines(){
  try{
    const res = await authFetch(`${API}/api/machines?area=${encodeURIComponent(assign.value.area)}`);
    if (res.ok) machines.value = await res.json();
  } catch {}
}
const assignments = ref([]);
async function refreshAssignments(){
  const res = await authFetch(`${API}/api/tpm/assignments`);
  if (!res.ok) return;
  assignments.value = await res.json();
}
const assign = ref({ user_id: null, area: 'UTILITY', machine_id: null, form_id: null, schedule: '', target_date: '' });
function formLabel(f){
  if (!f) return '';
  let so = f.schedule_options;
  if (typeof so === 'string') { try { so = JSON.parse(so); } catch { so = []; } }
  const sched = Array.isArray(so) && so.length ? ' — ' + so.join(', ') : '';
  return `${f.name}${sched}`;
}
function loadMachines() {
  refreshMachines();
}
function updateScheduleChoices(){
  const f = tpmForms.value.find(x => x.id === assign.value.form_id);
  let so = f?.schedule_options;
  if (typeof so === 'string') { try { so = JSON.parse(so); } catch { so = []; } }
  const schedChoices = (Array.isArray(so) && so.length) ? so : scheduleChoices;
  if (!schedChoices.includes(assign.value.schedule)) assign.value.schedule = '';
}
async function addAssignment(){
  const a = assign.value;
  if (!a.user_id || !a.machine_id || !a.form_id || !a.schedule) { showToast('Lengkapi data assignment', { type:'error' }); return; }
  const res = await authFetch(`${API}/api/tpm/assignments`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ user_id: a.user_id, machine_id: a.machine_id, form_id: a.form_id, schedule: a.schedule, target_date: a.target_date || null }) });
  if (!res.ok) { showToast(await res.text(), { type:'error' }); return; }
  showToast('Assignment ditambahkan');
  refreshAssignments();
  assign.value = { user_id: null, area: 'UTILITY', machine_id: null, form_id: null, schedule: '', target_date: '' };
}
async function removeAssignment(a){
  if (!confirm('Hapus assignment ini?')) return;
  const res = await authFetch(`${API}/api/tpm/assignments/${a.id}`, { method:'DELETE' });
  if (!res.ok) { showToast(await res.text(), { type:'error' }); return; }
  showToast('Assignment dihapus');
  refreshAssignments();
}
async function exportAssignments(){
  try {
    const res = await authFetch(`${API}/api/tpm/assignments/export.xlsx`);
    if (!res.ok) throw new Error(await res.text());
    const blob = await res.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'tpm_assignments.xlsx';
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (e) {
    showToast(String(e?.message||e), { type:'error' });
  }
}

// Refresh data on mount
onMounted(() => {
  refreshForms();
  refreshMachines();
  refreshAssignments();
  refreshTechnicians();
  refreshFormsByType();
  unsubs = [
    subscribe('form_saved', () => refreshFormsByType()),
    subscribe('form_deleted', () => refreshFormsByType()),
  ];
});
</script>

<style scoped>
/* Enhanced animations and micro-interactions */
@keyframes slideInFromLeft {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideInFromRight {
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes bounceIn {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  50% {
    opacity: 1;
    transform: scale(1.05);
  }
  70% {
    transform: scale(0.9);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.animate-slide-in-left {
  animation: slideInFromLeft 0.5s ease-out;
}

.animate-slide-in-right {
  animation: slideInFromRight 0.5s ease-out;
}

.animate-bounce-in {
  animation: bounceIn 0.6s ease-out;
}

.animate-pulse-subtle {
  animation: pulse 2s infinite;
}

/* Enhanced hover effects */
.form-card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.form-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

/* Button ripple effect enhancement */
[v-ripple] {
  position: relative;
  overflow: hidden;
}

[v-ripple]::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}

[v-ripple]:active::before {
  width: 300px;
  height: 300px;
}

/* Gradient text effects */
.gradient-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Smooth transitions for form elements */
.form-input {
  transition: all 0.3s ease;
}

.form-input:focus {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
}

/* Loading states */
.loading-shimmer {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

/* Enhanced table row animations */
.table-row {
  transition: all 0.2s ease;
}

.table-row:hover {
  background-color: rgba(99, 102, 241, 0.05);
  transform: scale(1.01);
}

/* Status badge animations */
.status-badge {
  transition: all 0.3s ease;
}

.status-badge:hover {
  transform: scale(1.05);
}

/* Responsive grid adjustments */
@media (max-width: 768px) {
  .form-card {
    margin-bottom: 1rem;
  }

  .tab-buttons {
    flex-direction: column;
    gap: 0.5rem;
  }

  .action-buttons {
    flex-direction: column;
    width: 100%;
  }

  .action-buttons button {
    width: 100%;
    justify-content: center;
  }
}

/* Dark mode enhancements */
.dark .form-card {
  background: linear-gradient(135deg, rgba(31, 41, 55, 0.8) 0%, rgba(17, 24, 39, 0.8) 100%);
  border: 1px solid rgba(75, 85, 99, 0.3);
}

.dark .gradient-bg {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%);
}

/* Accessibility improvements */
@media (prefers-reduced-motion: reduce) {
  .animate-fade-in-up,
  .animate-slide-in-left,
  .animate-slide-in-right,
  .animate-bounce-in,
  .animate-pulse-subtle {
    animation: none;
  }

  .form-card,
  .form-input,
  [v-ripple],
  .table-row,
  .status-badge {
    transition: none;
  }
}

/* Focus visible for better accessibility */
.focus-visible:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}
</style>
