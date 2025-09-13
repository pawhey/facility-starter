<template>
  <div class="space-y-6 px-2" v-if="isSupervisor || isLeader || isAdmin">
    <div v-if="!selectedArea">
      <div v-if="availableAreas.length" class="w-full">
        <transition-group name="stagger" tag="div" class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          <button v-for="(a, index) in availableAreas" :key="a" v-ripple
                  :style="{ animationDelay: `${index * 0.1}s` }"
                  :class="[
                    'w-full h-56 rounded-xl text-white text-2xl font-bold shadow-lg hover:scale-105 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in',
                    a === 'UTILITY' ? 'bg-gradient-to-br from-[#4CAF50] to-[#388E3C]' :
                    a === 'SPECIAL PROCESS' ? 'bg-gradient-to-br from-[#2196F3] to-[#1976D2]' :
                    a === 'WWTP' ? 'bg-gradient-to-br from-[#FF9800] to-[#F57C00]' :
                    'bg-gradient-to-br from-[#89c789] to-[#71b171]'
                  ]"
                  @click="console.log('Area button clicked for', a); selectArea(a)">
            <div class="flex flex-col items-center justify-center h-full">
              <!-- UTILITY Icon -->
              <span v-if="a === 'UTILITY'" class="text-6xl mb-3">⚡</span>
              <!-- SPECIAL PROCESS Icon -->
              <span v-else-if="a === 'SPECIAL PROCESS'" class="text-6xl mb-3">🔬</span>
              <!-- WWTP Icon -->
              <span v-else-if="a === 'WWTP'" class="text-6xl mb-3">💧</span>
              <!-- Default Icon -->
              <span v-else class="text-6xl mb-3">🏭</span>
              {{ a }}
            </div>
          </button>
        </transition-group>
      </div>
      <div v-else class="text-center text-gray-500 dark:text-gray-400 animate-fade-in">Belum ada mesin dengan form TPM pada area mana pun.</div>
    </div>

    <div v-else class="space-y-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button v-ripple class="px-3 py-2 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-gray-700 dark:text-gray-200" @click="handleBack">Kembali</button>
          <h2 class="text-lg font-semibold dark:text-gray-100">{{ selectedArea }}</h2>
        </div>
        <div class="flex items-center gap-2" v-if="isSupervisor">
          <button v-ripple class="px-3 py-2 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-gray-700 dark:text-gray-200" @click="openAdd()">Tambah Mesin</button>
        </div>
      </div>

      <div v-if="loading" class="w-full">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          <div v-for="i in 6" :key="i" class="p-4 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm animate-pulse min-h-[280px]">
            <div class="aspect-video w-full bg-gray-200 dark:bg-gray-700 rounded-lg mb-3"></div>
            <div class="h-5 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
            <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-3"></div>
            <div class="h-2 bg-gray-200 dark:bg-gray-700 rounded mb-1"></div>
            <div class="h-9 bg-gray-200 dark:bg-gray-700 rounded mb-3"></div>
            <div class="space-y-2">
              <div class="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div class="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div class="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          </div>
        </div>
      </div>
      <div v-else-if="machines.length===0" class="text-center text-gray-500 dark:text-gray-400 animate-fade-in">Belum ada mesin pada area ini.</div>
      <div v-else class="w-full">
        <transition-group name="stagger" tag="div" class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          <div v-for="(m, index) in machines" :key="m.id"
               :style="{ animationDelay: `${index * 0.05}s` }"
               class="p-4 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-xl hover:scale-105 transition-all duration-300 transform hover:-translate-y-1 animate-fade-in min-h-[280px]">
            <div class="aspect-video w-full bg-gray-100 dark:bg-[#111] rounded-lg overflow-hidden flex items-center justify-center mb-2 relative">
              <img v-if="m.photo_url" :src="photoSrc(m)" class="w-full h-full object-cover transition-opacity duration-300" alt="foto mesin" />
              <div v-else class="text-gray-400 text-sm flex items-center">
                <svg class="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"/>
                </svg>
                Tidak ada foto
              </div>
            </div>
            <div class="font-semibold text-sm dark:text-gray-100 leading-tight" :title="m.name">{{ m.name }}</div>
            <div class="text-xs text-gray-500 mt-1 leading-tight" :title="m.description">{{ m.description || '-' }}</div>
            <div class="mt-3 flex gap-2 text-xs">
              <a v-if="m.manual_url" :href="fileSrc(m.manual_url)" target="_blank" class="underline text-blue-700 dark:text-[#8ab4f8] hover:text-blue-900 transition-colors">Manual</a>
              <a v-if="m.wi_url" :href="fileSrc(m.wi_url)" target="_blank" class="underline text-blue-700 dark:text-[#8ab4f8] hover:text-blue-900 transition-colors">WI</a>
            </div>
            <div v-if="isSupervisor" class="mt-3 space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-xs text-gray-600 dark:text-gray-400 font-medium">Foto:</label>
                <div>
                  <input :id="'file_'+m.id" type="file" accept="image/*" class="hidden" @change="onChoosePhoto(m, $event)" />
                  <button v-ripple class="px-3 py-1.5 text-xs rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors" @click="triggerFile(m)">Upload</button>
                </div>
              </div>
              <div class="flex items-center justify-between">
                <label class="text-xs text-gray-600 dark:text-gray-400 font-medium">Manual:</label>
                <div>
                  <input :id="'manual_'+m.id" type="file" accept=".pdf,application/pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" class="hidden" @change="onChooseManual(m, $event)" />
                  <button v-ripple class="px-3 py-1.5 text-xs rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors" @click="triggerManual(m)">{{ m.manual_url ? 'Ganti' : 'Upload' }}</button>
                </div>
              </div>
              <div class="flex items-center justify-between">
                <label class="text-xs text-gray-600 dark:text-gray-400 font-medium">Work Inst.:</label>
                <div>
                  <input :id="'wi_'+m.id" type="file" accept=".pdf,application/pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" class="hidden" @change="onChooseWI(m, $event)" />
                  <button v-ripple class="px-3 py-1.5 text-xs rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors" @click="triggerWI(m)">{{ m.wi_url ? 'Ganti' : 'Upload' }}</button>
                </div>
              </div>
              <div class="flex justify-center">
                <button v-ripple class="px-3 py-1.5 text-xs rounded bg-red-500 hover:bg-red-600 text-white font-medium transition-colors flex items-center gap-1" @click="deleteMachine(m)">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/>
                  </svg>
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </transition-group>
      </div>
    </div>

    <!-- Add machine modal -->
    <transition name="modal">
      <div v-if="showAdd" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div class="w-full max-w-md bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-2xl transform transition-all duration-300 animate-fade-in">
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-gradient-to-br from-[#1a73e8] to-[#1557b0] rounded-full flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/>
                </svg>
              </div>
              <h3 class="text-xl font-bold dark:text-gray-100">Tambah Mesin Baru</h3>
            </div>
            <button v-ripple @click="closeAdd" class="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
              </svg>
            </button>
          </div>
        <div class="space-y-5">
          <div class="space-y-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Area</label>
            <select v-model="draft.area" class="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-[#1e1e1e] focus:ring-2 focus:ring-[#1a73e8] focus:border-transparent transition-all duration-200">
              <option value="UTILITY">⚡ UTILITY</option>
              <option value="SPECIAL PROCESS">🔬 SPECIAL PROCESS</option>
              <option value="WWTP">💧 WWTP</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Nama Mesin</label>
            <input v-model="draft.name" class="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-[#1e1e1e] focus:ring-2 focus:ring-[#1a73e8] focus:border-transparent transition-all duration-200" placeholder="Masukkan nama mesin..." />
          </div>
          <div class="space-y-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Deskripsi</label>
            <input v-model="draft.description" class="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-[#1e1e1e] focus:ring-2 focus:ring-[#1a73e8] focus:border-transparent transition-all duration-200" placeholder="Opsional - deskripsi mesin" />
          </div>
          <div class="space-y-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Form TPM</label>
            <select v-model.number="draft.form_id" class="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-[#1e1e1e] focus:ring-2 focus:ring-[#1a73e8] focus:border-transparent transition-all duration-200">
              <option :value="null">📝 - Tidak ada -</option>
              <option v-for="f in tpmForms" :key="f.id" :value="f.id">📋 {{ formLabel(f) }}</option>
            </select>
          </div>
          <div class="flex gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
            <button v-ripple class="px-6 py-2.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 font-medium transition-all duration-200" @click="closeAdd">Batal</button>
            <button v-ripple class="px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#1a73e8] to-[#1557b0] hover:from-[#1557b0] hover:to-[#0d47a1] text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2" @click="saveAdd">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
              </svg>
              Simpan
            </button>
          </div>
        </div>
      </div>
    </div>
    </transition>

    <!-- Set form modal -->
    <transition name="modal">
      <div v-if="showSetForm" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div class="w-full max-w-md bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-2xl transform transition-all duration-300 animate-fade-in">
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-gradient-to-br from-[#ff9800] to-[#f57c00] rounded-full flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/>
                </svg>
              </div>
              <h3 class="text-xl font-bold dark:text-gray-100">Pilih Form TPM</h3>
            </div>
            <button v-ripple @click="closeSetForm" class="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
                </svg>
              </button>
          </div>
          <div class="space-y-5">
            <div class="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Mesin yang dipilih:</div>
              <div class="text-lg font-semibold text-gray-800 dark:text-gray-200">{{ setFormSelectedMachine?.name }}</div>
            </div>
            <div class="space-y-2">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Form TPM</label>
              <select v-model.number="setFormSelectedFormId" class="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-[#1e1e1e] focus:ring-2 focus:ring-[#ff9800] focus:border-transparent transition-all duration-200">
                <option v-for="f in tpmForms" :key="f.id" :value="f.id">📋 {{ formLabel(f) }}</option>
              </select>
            </div>
            <div class="flex gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
              <button v-ripple class="px-6 py-2.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 font-medium transition-all duration-200" @click="closeSetForm">Batal</button>
              <button v-ripple class="px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#ff9800] to-[#f57c00] hover:from-[#f57c00] hover:to-[#ef6c00] text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2" @click="saveSetForm">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                </svg>
                Simpan
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- Add/Edit Assignment Modal (disabled) -->
    <div v-if="false" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div class="w-full max-w-md bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
        <div class="flex items-center justify-between mb-2"><h3 class="font-semibold">{{ isEditMode ? 'Edit' : 'Tambah' }} Jadwal TPM</h3><button @click="closeAssignmentModal">✕</button></div>
        <div class="space-y-3">
          <div>
            <label class="block text-sm mb-1">Teknisi</label>
            <select v-model.number="assignmentDraft.user_id" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#1e1e1e]">
              <option v-for="u in technicians" :key="u.id" :value="u.id">{{ u.username }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm mb-1">Mesin</label>
            <select v-model.number="assignmentDraft.machine_id" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#1e1e1e]">
              <option v-for="m in machines" :key="m.id" :value="m.id">{{ m.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm mb-1">Form TPM</label>
            <select v-model.number="assignmentDraft.form_id" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#1e1e1e]" @change="onFormChange">
              <option v-for="f in tpmForms" :key="f.id" :value="f.id">{{ formLabel(f) }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm mb-1">Jadwal</label>
            <select v-model="assignmentDraft.schedule" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#1e1e1e]">
              <option v-for="s in currentScheduleOptions" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm mb-1">Target Pengerjaan</label>
            <input type="date" v-model="assignmentDraft.target_date" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#1e1e1e]" />
          </div>
          <div v-if="isEditMode">
            <label class="block text-sm mb-1">Status</label>
            <select v-model.number="assignmentDraft.status" class="w-full border rounded px-3 py-2 bg-white dark:bg-[#1e1e1e]">
              <option :value="0">Belum Selesai</option>
              <option :value="1">Selesai</option>
            </select>
          </div>
          <div class="flex gap-2 justify-end">
            <button class="px-3 py-2 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700" @click="closeAssignmentModal">Batal</button>
            <button class="px-3 py-2 rounded bg-[#1a73e8] text-white" @click="saveAssignment">Simpan</button>
          </div>
        </div>
      </div>
    </div>

    <!-- TPM Assignments Table (disabled) -->
    <div v-if="false" class="mt-8">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold dark:text-gray-100">Penugasan TPM</h3>
        <button v-if="isAdmin" v-ripple class="px-3 py-2 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-gray-700 dark:text-gray-200" @click="openAssignmentModal()">Tambah Penugasan</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" class="px-6 py-3">Teknisi</th>
              <th scope="col" class="px-6 py-3">Mesin</th>
              <th scope="col" class="px-6 py-3">Form</th>
              <th scope="col" class="px-6 py-3">Jadwal</th>
              <th scope="col" class="px-6 py-3">Target</th>
              <th scope="col" class="px-6 py-3">Status</th>
              <th scope="col" class="px-6 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in assignments" :key="a.id" class="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
              <td class="px-6 py-4">{{ a.username }}</td>
              <td class="px-6 py-4">{{ a.machine_name }}</td>
              <td class="px-6 py-4">{{ a.form_name }}</td>
              <td class="px-6 py-4">{{ a.schedule }}</td>
              <td class="px-6 py-4">{{ a.target_date }}</td>
              <td class="px-6 py-4">
                <span :class="{'bg-green-500': a.status, 'bg-yellow-500': !a.status}" class="text-white text-xs font-medium mr-2 px-2.5 py-0.5 rounded">{{ a.status ? 'Selesai' : 'Belum Selesai' }}</span>
              </td>
              <td class="px-6 py-4">
                <button v-if="isAdmin" class="font-medium text-blue-600 dark:text-blue-500 hover:underline" @click="openAssignmentModal(a)">Edit</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pilih Assignment TPM -->
    <transition name="modal">
      <div v-if="showAssignments" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div class="w-full max-w-lg bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-2xl transform transition-all duration-300 animate-fade-in">
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-gradient-to-br from-[#4caf50] to-[#388e3c] rounded-full flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" clip-rule="evenodd"/>
                </svg>
              </div>
              <h3 class="text-xl font-bold dark:text-gray-100">Pilih Jadwal TPM</h3>
            </div>
            <button v-ripple @click="closeAssignments" class="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
              </svg>
            </button>
          </div>
        <div class="space-y-5">
          <div class="text-sm text-gray-600 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
            Pilih tugas TPM yang akan dikerjakan:
          </div>
          <div v-if="userAssignments.length === 0" class="text-center py-12 text-gray-500 dark:text-gray-400">
            <svg class="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/>
            </svg>
            <div class="text-lg font-medium mb-2">Tidak ada tugas TPM</div>
            <div class="text-sm">Belum ada tugas TPM yang tersedia untuk mesin ini.</div>
          </div>
          <div v-else class="space-y-3 max-h-80 overflow-y-auto">
            <div v-for="assignment in userAssignments" :key="assignment.id"
                 class="p-4 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 dark:hover:from-blue-900/20 dark:hover:to-indigo-900/20 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-200 transform hover:scale-[1.02] hover:shadow-md"
                 @click="selectAssignment(assignment)">
              <div class="flex items-start justify-between mb-2">
                <div class="font-semibold text-gray-800 dark:text-gray-200">{{ assignment.machine_name }}</div>
                <div class="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full">
                  {{ assignment.schedule }}
                </div>
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400 mb-2">{{ assignment.form_name }}</div>
              <div class="text-xs text-gray-500 dark:text-gray-500 flex items-center gap-1">
                <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/>
                </svg>
                Target: {{ assignment.target_date || 'Tidak ditentukan' }}
              </div>
            </div>
          </div>
          <div class="flex gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
            <button v-ripple class="px-6 py-2.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 font-medium transition-all duration-200" @click="closeAssignments">Tutup</button>
          </div>
        </div>
      </div>
    </div>
    </transition>
  </div>

  <!-- Area selection for technicians -->
  <div v-if="isTechnician && !selectedArea" class="space-y-6 px-2">
    <div class="text-center p-8">
      <div class="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg mb-4">
        <svg class="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      </div>
      <h1 class="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
        Panduan TPM
      </h1>
      <p class="text-slate-600 dark:text-slate-400 text-lg mb-6">
        Area kerja Anda: <strong>{{ userArea }}</strong>
      </p>
      <button
        v-ripple
        class="px-6 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200"
        @click="selectArea(userArea)"
      >
        Lihat Dokumentasi Mesin
      </button>
    </div>
  </div>

  <!-- Read-only view for technicians -->
  <div v-else-if="isTechnician" class="space-y-6 px-2">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <button v-ripple class="px-3 py-2 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-gray-700 dark:text-gray-200" @click="$emit('back')">Kembali</button>
        <h2 class="text-lg font-semibold dark:text-gray-100">Panduan Mesin TPM - Area {{ userArea }}</h2>
      </div>
    </div>

    <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6">
      <div class="flex items-center gap-3">
        <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
        <div>
          <h3 class="font-semibold text-blue-800 dark:text-blue-200">Panduan untuk Teknisi Baru</h3>
          <p class="text-sm text-blue-600 dark:text-blue-400">Lihat dokumentasi mesin di area Anda untuk referensi pekerjaan TPM</p>
        </div>
      </div>
    </div>

    <div v-if="loading" class="w-full">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
        <div v-for="i in 6" :key="i" class="p-4 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm animate-pulse min-h-[280px]">
          <div class="aspect-video w-full bg-gray-200 dark:bg-gray-700 rounded-lg mb-3"></div>
          <div class="h-5 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
          <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-3"></div>
        </div>
      </div>
    </div>

    <div v-else-if="machines.length===0" class="text-center text-gray-500 dark:text-gray-400 animate-fade-in">
      <svg class="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-7 7z"/>
      </svg>
      <div class="text-lg font-medium mb-2">Tidak ada mesin di area ini</div>
      <div class="text-sm">Belum ada mesin yang terdaftar di area {{ userArea }}</div>
    </div>

    <div v-else class="w-full">
      <transition-group name="stagger" tag="div" class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
        <div v-for="(m, index) in machines" :key="m.id"
             :style="{ animationDelay: `${index * 0.05}s` }"
             class="p-4 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-xl hover:scale-105 transition-all duration-300 transform hover:-translate-y-1 animate-fade-in min-h-[280px]">

          <!-- Machine Image -->
          <div class="aspect-video w-full bg-gray-100 dark:bg-[#111] rounded-lg overflow-hidden flex items-center justify-center mb-2 relative">
            <img v-if="m.photo_url" :src="photoSrc(m)" class="w-full h-full object-cover transition-opacity duration-300" alt="foto mesin" />
            <div v-else class="text-gray-400 text-sm flex items-center">
              <svg class="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"/>
              </svg>
              Tidak ada foto
            </div>
          </div>

          <!-- Machine Info -->
          <div class="font-semibold text-sm dark:text-gray-100 leading-tight mb-1" :title="m.name">{{ m.name }}</div>
          <div class="text-xs text-gray-500 mt-1 leading-tight mb-3" :title="m.description">{{ m.description || '-' }}</div>

          <!-- Documentation Links (Read-only for technicians) -->
          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs">
              <label class="text-gray-600 dark:text-gray-400 font-medium">Manual:</label>
              <a v-if="m.manual_url" :href="fileSrc(m.manual_url)" target="_blank" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline flex items-center gap-1">
                <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14,2 14,8 20,8"/>
                </svg>
                Lihat Manual
              </a>
              <span v-else class="text-gray-400">Tidak tersedia</span>
            </div>

            <div class="flex items-center justify-between text-xs">
              <label class="text-gray-600 dark:text-gray-400 font-medium">Work Inst.:</label>
              <a v-if="m.wi_url" :href="fileSrc(m.wi_url)" target="_blank" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline flex items-center gap-1">
                <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14,2 14,8 20,8"/>
                </svg>
                Lihat WI
              </a>
              <span v-else class="text-gray-400">Tidak tersedia</span>
            </div>
          </div>

          <!-- TPM Tasks for this machine (if any) -->
          <div v-if="machineTasks[m.id] && machineTasks[m.id].length > 0" class="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div class="text-xs text-gray-600 dark:text-gray-400 mb-2">Tugas TPM aktif:</div>
            <div class="space-y-1">
              <div v-for="task in machineTasks[m.id]" :key="task.id" class="text-xs bg-blue-50 dark:bg-blue-900/20 rounded px-2 py-1">
                <div class="font-medium">{{ task.form_name }}</div>
                <div class="text-gray-500">{{ task.schedule }} • Due: {{ task.due_date }}</div>
              </div>
            </div>
          </div>
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, onUnmounted } from 'vue';
import { authFetch, currentUser } from '../lib/auth.js';
import { API_BASE as API } from '../lib/api.js';
import { showToast } from '../lib/toast.js';
import { subscribe } from '../lib/events.js';

const props = defineProps({ forms: { type: Array, default: () => [] }, mode: { type: String, default: 'fill' } });
const emit = defineEmits(['go-fill','go-export']);

const selectedArea = ref('');
const loading = ref(false);
const machines = ref([]);
const tpmForms = ref([]);
const isAdmin = computed(() => currentUser.value?.role === 'admin');
const isLeader = computed(() => ['admin', 'leader'].includes(currentUser.value?.role));
const isSupervisor = computed(() => ['admin', 'supervisor'].includes(currentUser.value?.role));
const isTechnician = computed(() => currentUser.value?.role === 'teknisi');
const userArea = computed(() => currentUser.value?.area || '');
const allAreas = ['UTILITY','SPECIAL PROCESS','WWTP'];
const availableAreas = ref([]);
const assignments = ref([]);
const technicians = ref([]);
const machineTasks = ref({});

// Show duplicate-friendly label for forms: include schedules
function formLabel(f){
  if (!f) return '';
  let so = f.schedule_options;
  if (typeof so === 'string') { try { so = JSON.parse(so); } catch { so = []; } }
  const sched = Array.isArray(so) && so.length ? ' — ' + so.join(', ') : '';
  return `${f.name || ''}${sched}`;
}

function selectArea(area){
  console.log('selectArea called with area:', area);
  selectedArea.value = area;
  refreshMachines();
  refreshAssignments();
}

function photoSrc(m){
  if (!m?.photo_url) return '';
  // if already absolute
  if (/^https?:\/\//i.test(m.photo_url)) return m.photo_url;
  const base = API.replace(/\/$/, '');
  const p = String(m.photo_url||'');
  return base + (p.startsWith('/') ? p : ('/' + p));
}

function fileSrc(u){
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  const base = API.replace(/\/$/, '');
  const p = String(u||'');
  return base + (p.startsWith('/') ? p : ('/' + p));
}

async function refreshMachines(){
  console.log('refreshMachines called');
  loading.value = true;
  try {
    // For technicians, load machines from their assigned area
    const areaToLoad = isTechnician.value ? userArea.value : selectedArea.value;
    const url = `${API}/api/machines?area=${encodeURIComponent(areaToLoad)}`;
    console.log('Fetching machines URL:', url);
    const res = await authFetch(url);
    console.log('Response status:', res.status, 'ok:', res.ok);
    if (!res.ok) throw new Error(await res.text());
    let list = await res.json();
    console.log('Machines received:', list);
    if (!isSupervisor.value && !isLeader.value) list = (list||[]).filter(x => !!x.form_id);
    machines.value = list;

    // Load TPM tasks for these machines (for technicians)
    if (isTechnician.value && list.length > 0) {
      await loadMachineTasks(list);
    }
  } catch (e) {
    console.log('Error in refreshMachines:', e);
    if (!isTechnician.value) {
      showToast(String(e?.message||e), { type:'error' });
    }
    machines.value = [];
  }
  finally { loading.value = false; }
  if (isSupervisor.value || isLeader.value) await ensureFormsLoaded();
}

async function refreshAssignments(){
  console.log('refreshAssignments called');
  // Only supervisors and admins can view all assignments
  if (!isSupervisor.value && !isLeader.value) {
    assignments.value = [];
    return;
  }

  try {
    const url = `${API}/api/tpm/assignments`;
    console.log('Fetching assignments URL:', url);
    const res = await authFetch(url);
    console.log('Response status:', res.status, 'ok:', res.ok);
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    console.log('Assignments received:', data);
    assignments.value = data;
  } catch (e) {
    console.log('Error in refreshAssignments:', e);
    // Don't show error for technicians - they shouldn't access this
    if (isSupervisor.value || isLeader.value) {
      showToast(String(e?.message||e), { type:'error' });
    }
    assignments.value = [];
  }
}

async function refreshTechnicians(){
  try {
    const res = await authFetch(`${API}/api/users?role=teknisi`);
    if (!res.ok) throw new Error(await res.text());
    technicians.value = await res.json();
  } catch (e) { showToast(String(e?.message||e), { type:'error' }); }
}

async function loadMachineTasks(machineList){
  try {
    const res = await authFetch(`${API}/api/tpm/tasks?mine=1`);
    if (!res.ok) throw new Error(await res.text());
    const tasks = await res.json();

    // Group tasks by machine_id
    const tasksByMachine = {};
    tasks.forEach(task => {
      if (!tasksByMachine[task.machine_id]) {
        tasksByMachine[task.machine_id] = [];
      }
      tasksByMachine[task.machine_id].push(task);
    });

    machineTasks.value = tasksByMachine;
  } catch (e) {
    // Don't show error for technicians - just set empty tasks
    machineTasks.value = {};
  }
}

async function ensureFormsLoaded(){
  try {
    const res = await authFetch(`${API}/api/forms?type=tpm`);
    if (res.ok) tpmForms.value = await res.json();
  } catch {}
}

async function refreshAreas(){
  // Teknisi: hanya area yang ditetapkan
  if (isTechnician.value && userArea.value) {
    availableAreas.value = allAreas.filter(a => a === String(userArea.value).toUpperCase());
    // Auto-select technician's area
    if (availableAreas.value.length > 0) {
      selectedArea.value = availableAreas.value[0];
    }
    return;
  }
  // Supervisors and Leaders: can see all areas
  if (isSupervisor.value || isLeader.value) {
    availableAreas.value = allAreas.slice();
    return;
  }
  if (isAdmin.value) { availableAreas.value = allAreas.slice(); return; }
  try {
    const res = await authFetch(`${API}/api/machines`);
    if (!res.ok) throw new Error(await res.text());
    const list = await res.json();
    const set = new Set((list||[]).filter(m => !!m.form_id).map(m => String(m.area||'').toUpperCase()));
    availableAreas.value = allAreas.filter(a => set.has(a));
  } catch { availableAreas.value = []; }
}

function handleBack() {
  // Handle internal navigation steps
  if (selectedArea.value) {
    backToAreas();
    return true;
  }
  // No more internal steps, let main navigation handle it
  return false;
}

// Assignment selection modal
const showAssignments = ref(false);
const userAssignments = ref([]);
const selectedMachine = ref(null);

watch(showAssignments, (newVal) => {
  console.log('showAssignments changed to:', newVal);
});

function backToAreas(){
  selectedArea.value='';
  machines.value=[];
  refreshAreas();
  // Reset state untuk navigasi yang lebih baik
  showAssignments.value = false;
  userAssignments.value = [];
  selectedMachine.value = null;
}

let unsubs = [];
onMounted(() => {
  if (!selectedArea.value) refreshAreas();
  refreshTechnicians();
  // For technicians, load machines immediately after areas are set
  if (isTechnician.value) {
    // Machines will be loaded automatically when selectedArea is set in refreshAreas
  }
  unsubs = [
    subscribe('machine_created', () => { if (!selectedArea.value) refreshAreas(); else { refreshAreas(); refreshMachines(); } }),
    subscribe('machine_updated', () => { if (!selectedArea.value) refreshAreas(); else { refreshAreas(); refreshMachines(); } }),
    subscribe('machine_deleted', () => { if (!selectedArea.value) refreshAreas(); else { refreshAreas(); refreshMachines(); } }),
    subscribe('form_saved', () => { if (!selectedArea.value) refreshAreas(); else refreshMachines(); }),
    subscribe('assignment_changed', refreshAssignments),
  ];
});
onUnmounted(() => { unsubs.forEach(fn => fn()); unsubs=[]; });
watch([isAdmin, isSupervisor, isLeader, isTechnician], () => { if (!selectedArea.value) refreshAreas(); });

// Watch for selectedArea changes to load machines for technicians
watch(selectedArea, (newArea) => {
  console.log('selectedArea changed to:', newArea);
  if (newArea && isTechnician.value) {
    refreshMachines();
  }
});

function goPM(m){
  if (!m.form_id) { if (isAdmin.value) editForm(m); else showToast('Form belum diset untuk mesin ini', { type:'error' }); return; }
  if (props.mode === 'export') emit('go-export', m.form_id);
  else { openAssignments(m); }
}

// Upload photo
function triggerFile(m){
  const el = document.getElementById('file_' + m.id);
  if (el) el.click();
}
async function onChoosePhoto(m, ev){
  console.log('onChoosePhoto called for machine:', m);
  const file = ev?.target?.files?.[0];
  if (!file) return;
  console.log('Selected file:', file);
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const image = reader.result;
      console.log('Image data loaded, uploading...');
      const url = `${API}/api/machines/${m.id}/photo`;
      console.log('POST URL:', url);
      const res = await authFetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ image }) });
      console.log('Response status:', res.status, 'ok:', res.ok);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      console.log('Photo updated:', data);
      m.photo_url = data.photo_url;
      showToast('Foto diperbarui');
    } catch (e) {
      console.log('Error in onChoosePhoto:', e);
      showToast(String(e?.message||e), { type:'error' });
    }
  };
  reader.readAsDataURL(file);
}

// Manual & WI upload
function triggerManual(m){ const el = document.getElementById('manual_' + m.id); if (el) el.click(); }
function triggerWI(m){ const el = document.getElementById('wi_' + m.id); if (el) el.click(); }
async function onChooseManual(m, ev){
  console.log('onChooseManual called for machine:', m);
  const file = ev?.target?.files?.[0]; if (!file) return;
  console.log('Selected file:', file);
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      console.log('File data loaded, uploading manual...');
      const url = `${API}/api/machines/${m.id}/manual`;
      console.log('POST URL:', url);
      const res = await authFetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ file: reader.result }) });
      console.log('Response status:', res.status, 'ok:', res.ok);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      console.log('Manual uploaded:', data);
      m.manual_url = data.manual_url; showToast('Manual diupload');
    } catch (e) {
      console.log('Error in onChooseManual:', e);
      showToast(String(e?.message||e), { type:'error' });
    }
  };
  reader.readAsDataURL(file);
}
async function onChooseWI(m, ev){
  console.log('onChooseWI called for machine:', m);
  const file = ev?.target?.files?.[0]; if (!file) return;
  console.log('Selected file:', file);
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      console.log('File data loaded, uploading WI...');
      const url = `${API}/api/machines/${m.id}/wi`;
      console.log('POST URL:', url);
      const res = await authFetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ file: reader.result }) });
      console.log('Response status:', res.status, 'ok:', res.ok);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      console.log('WI uploaded:', data);
      m.wi_url = data.wi_url; showToast('Work Instruction diupload');
    } catch (e) {
      console.log('Error in onChooseWI:', e);
      showToast(String(e?.message||e), { type:'error' });
    }
  };
  reader.readAsDataURL(file);
}

// Assignment selection modal
async function openAssignments(m){
  console.log('openAssignments called for machine:', m);
  selectedMachine.value = m;
  showAssignments.value = true;
  await refreshUserAssignments(m.id);
}

async function refreshUserAssignments(machineId){
  console.log('refreshUserAssignments called for machineId:', machineId);
  try {
    const url = `${API}/api/tpm/assignments/by-user`;
    console.log('Fetching user assignments URL:', url);
    const res = await authFetch(url);
    console.log('Response status:', res.status, 'ok:', res.ok);
    if (!res.ok) throw new Error(await res.text());
    const allAssignments = await res.json();
    console.log('All user assignments received:', allAssignments);
    // Filter assignments for the current user and selected machine
    userAssignments.value = allAssignments.filter(a => a.machine_id === machineId);
    console.log('Filtered user assignments:', userAssignments.value);
  } catch (e) {
    console.log('Error in refreshUserAssignments:', e);
    showToast(String(e?.message||e), { type:'error' });
    userAssignments.value = [];
  }
}

function closeAssignments(){
  showAssignments.value = false;
  userAssignments.value = [];
}

function selectAssignment(assignment){
  emit('go-fill', {
    formId: assignment.form_id,
    machineId: assignment.machine_id,
    schedule: assignment.schedule,
    assignmentId: assignment.id
  });
  closeAssignments();
}

// Add machine
const showAdd = ref(false);
const draft = ref({ area: '', name: '', description: '', form_id: null });
function openAdd(){ draft.value = { area: selectedArea.value, name:'', description:'', form_id: null }; showAdd.value = true; ensureFormsLoaded(); }
function closeAdd(){ showAdd.value=false; }
async function saveAdd(){
  console.log('saveAdd called');
  if (!draft.value.name) { showToast('Nama wajib diisi', { type:'error' }); return; }
  try {
    const body = { name: draft.value.name, area: draft.value.area, description: draft.value.description||'', form_id: draft.value.form_id ?? null };
    console.log('Saving machine with body:', body);
    const url = `${API}/api/machines`;
    console.log('POST URL:', url);
    const res = await authFetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body) });
    console.log('Response status:', res.status, 'ok:', res.ok);
    if (!res.ok) throw new Error(await res.text());
    const rec = await res.json();
    console.log('Machine added:', rec);
    machines.value.push(rec);
    showAdd.value = false;
    showToast('Mesin ditambahkan');
  } catch (e) {
    console.log('Error in saveAdd:', e);
    showToast(String(e?.message||e), { type:'error' });
  }
}

// Set form (pakai nama berbeda agar tidak bentrok dengan "Assign")
const showSetForm = ref(false);
const setFormSelectedMachine = ref(null);
const setFormSelectedFormId  = ref(null);

function editForm(m){
  showSetForm.value = true;
  setFormSelectedMachine.value = m;
  setFormSelectedFormId.value  = m?.form_id ?? null;
  ensureFormsLoaded();
}
function closeSetForm(){ showSetForm.value=false; }
async function saveSetForm(){
  console.log('saveSetForm called');
  const payload = {
    machine_id: setFormSelectedMachine.value.id,
    form_id:    setFormSelectedFormId.value
  };
  console.log('Setting form with payload:', payload);
  // PUT to machines
  try {
    const body = { name: setFormSelectedMachine.value.name, area: setFormSelectedMachine.value.area, description: setFormSelectedMachine.value.description||'', form_id: payload.form_id, order_index: setFormSelectedMachine.value.order_index||0 };
    console.log('PUT body:', body);
    const url = `${API}/api/machines/${payload.machine_id}`;
    console.log('PUT URL:', url);
    const res = await authFetch(url, { method:'PUT', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body) });
    console.log('Response status:', res.status, 'ok:', res.ok);
    if (!res.ok) throw new Error(await res.text());
    const rec = await res.json();
    console.log('Machine updated:', rec);
    Object.assign(setFormSelectedMachine.value, rec);
  } catch (e) {
    console.log('Error in saveSetForm:', e);
    showToast(String(e?.message||e), { type:'error' });
  }
}

async function deleteMachine(m){
  console.log('deleteMachine called for machine:', m.id);
  if (!confirm('Apakah Anda yakin ingin menghapus mesin ini?')) return;
  try {
    const res = await authFetch(`${API}/api/machines/${m.id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(await res.text());
    machines.value = machines.value.filter(x => x.id !== m.id);
    showToast('Mesin dihapus');
  } catch (e) {
    showToast(String(e?.message||e), { type:'error' });
  }
}

// Assignment Modal

// Assignment Modal
const showAssignmentModal = ref(false);
const isEditMode = ref(false);
const assignmentDraft = ref({});
const currentScheduleOptions = ref(['Weekly','Monthly','Quarterly','Semi Annually','Annually']);
function openAssignmentModal(assignment = null) {
  isEditMode.value = !!assignment;
  assignmentDraft.value = assignment ? { ...assignment } : { user_id: null, machine_id: null, form_id: null, schedule: '', target_date: '', status: 0 };
  if (!isEditMode.value) {
    // For new assignments, set default schedule options
    currentScheduleOptions.value = ['Weekly','Monthly','Quarterly','Semi Annually','Annually'];
  } else {
    // For editing, load schedule options for the current form
    refreshScheduleOptionsForForm(assignmentDraft.value.form_id);
  }
  showAssignmentModal.value = true;
}

async function onFormChange() {
  const formId = assignmentDraft.value.form_id;
  if (formId) {
    await refreshScheduleOptionsForForm(formId);
  } else {
    currentScheduleOptions.value = ['Weekly','Monthly','Quarterly','Semi Annually','Annually'];
  }
}

async function refreshScheduleOptionsForForm(formId) {
  if (!formId) {
    currentScheduleOptions.value = ['Weekly','Monthly','Quarterly','Semi Annually','Annually'];
    return;
  }
  try {
    const res = await authFetch(`${API}/api/forms/${formId}`);
    if (res.ok) {
      const form = await res.json();
      if (Array.isArray(form.schedule_options) && form.schedule_options.length) {
        currentScheduleOptions.value = form.schedule_options;
        // Auto-select first option if no schedule is set
        if (!assignmentDraft.value.schedule) {
          assignmentDraft.value.schedule = form.schedule_options[0];
        }
      } else {
        currentScheduleOptions.value = ['Weekly','Monthly','Quarterly','Semi Annually','Annually'];
      }
    }
  } catch (e) {
    currentScheduleOptions.value = ['Weekly','Monthly','Quarterly','Semi Annually','Annually'];
  }
}
function closeAssignmentModal() {
  showAssignmentModal.value = false;
}
async function saveAssignment() {
  const payload = { ...assignmentDraft.value };
  try {
    const url = isEditMode.value ? `${API}/api/tpm/assignments/${payload.id}` : `${API}/api/tpm/assignments`;
    const method = isEditMode.value ? 'PUT' : 'POST';
    const res = await authFetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) throw new Error(await res.text());
    showToast(`Jadwal TPM ${isEditMode.value ? 'diperbarui' : 'ditambahkan'}`);
    closeAssignmentModal();
    refreshAssignments();
  } catch (e) {
    showToast(String(e?.message || e), { type: 'error' });
  }
}
defineExpose({
  handleBack
});

</script>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}

.stagger-enter-active {
  animation: fadeIn 0.5s ease-out;
}

.stagger-enter {
  opacity: 0;
  transform: translateY(20px);
}

.stagger-enter-to {
  opacity: 1;
  transform: translateY(0);
}

.stagger-leave-active {
  animation: fadeIn 0.3s ease-in reverse;
}

/* Modal animations */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.modal-enter-from {
  opacity: 0;
  transform: scale(0.9) translateY(-20px);
}

.modal-enter-to {
  opacity: 1;
  transform: scale(1) translateY(0);
}

.modal-leave-from {
  opacity: 1;
  transform: scale(1) translateY(0);
}

.modal-leave-to {
  opacity: 0;
  transform: scale(0.9) translateY(-20px);
}
</style>
