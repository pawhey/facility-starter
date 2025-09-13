<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 via-red-50 to-rose-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
    <div class="max-w-7xl mx-auto space-y-8 p-4">
      <header class="text-center p-0.5 animate-fade-in-up">
        <FacilityManagementLogo />
      </header>

    <!-- PM Saya (TPM assignments) -->
    <section v-if="!isAdmin && user?.role !== 'operator'" class="space-y-6">
      <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/50 dark:border-slate-700/50">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <h3 class="text-xl font-bold text-slate-800 dark:text-slate-200">PM Saya (TPM)</h3>
          </div>
          <button
            v-ripple
            class="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 transition-all duration-200 flex items-center space-x-2"
            @click="refreshTasks"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </div>
      <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
        <div v-if="loadingTasks" class="p-3 text-gray-500">Refreshing…</div>
        <div v-else-if="tasks.length===0" class="p-3 text-gray-500">Tidak ada PM untuk Anda saat ini.</div>
        <div v-else class="divide-y dark:divide-gray-800">
          <div v-for="t in filteredTasks" :key="t.id" class="p-4 flex items-start justify-between hover:bg-gray-50 dark:hover:bg-gray-700">
            <div>
              <div class="font-semibold text-sm md:text-base">{{ t.machine_name }} — {{ t.form_name }}</div>
              <div class="text-xs md:text-sm text-gray-500 mt-1">
                Jadwal: {{ t.schedule }} | Jatuh Tempo: {{ t.due_date }} | Periode: {{ t.period_start }} s/d {{ t.period_end }} |
                Status:
                <b :class="t.status==='done' ? 'text-green-600' : (t.status==='submitted' ? 'text-yellow-600' : 'text-orange-600')">
                  {{ t.status==='submitted' ? 'menunggu approve' : t.status }}
                </b>
              </div>
            </div>
            <div class="flex flex-col items-end">
              <button v-if="t.status==='pending'" v-ripple class="px-4 py-2 rounded-lg bg-[#1a73e8] text-white text-sm font-medium" @click="openTaskDate(t)">Kerjakan</button>
              <span v-else-if="t.status==='submitted'" class="text-xs text-yellow-600">Menunggu approval</span>
              <span v-else class="text-xs text-green-600">Sudah dikerjakan</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Persetujuan TPM (Admin) -->
    <section v-if="isAdmin" class="space-y-6">
      <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/50 dark:border-slate-700/50">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <h3 class="text-xl font-bold text-slate-800 dark:text-slate-200">TPM Menunggu Approval</h3>
          </div>
          <button
            v-ripple
            class="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 transition-all duration-200 flex items-center space-x-2"
            @click="refreshApprovals"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </div>
      <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
        <div v-if="approvalsLoading" class="p-3 text-gray-500">Refreshing…</div>
        <div v-else-if="approvals.length===0" class="p-3 text-gray-500">Tidak ada yang menunggu.</div>
        <div v-else class="divide-y dark:divide-gray-800">
          <div v-for="a in approvals" :key="a.id" class="p-4 flex items-start justify-between hover:bg-gray-50 dark:hover:bg-gray-700">
            <div class="text-sm md:text-base">
              <div class="font-semibold">{{ a.machine_name || '-' }} — {{ a.form_name }}</div>
              <div class="text-xs md:text-sm text-gray-500 mt-1">{{ new Date(a.submitted_at).toLocaleString() }} | {{ a.schedule }}</div>
            </div>
            <button v-ripple class="px-4 py-2 rounded-lg bg-[#34a853] text-white text-sm font-medium" @click="approve(a)">Approve</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Modal pilih tanggal TPM using reusable component -->
    <Modal v-model="showTaskDate" title="Pilih Tanggal">
      <div class="space-y-4">
        <div class="text-sm">Form: <b>{{ pickedTask?.form_name }}</b></div>
        <div class="text-sm">Mesin: <b>{{ pickedTask?.machine_name }}</b></div>
        <div>
          <label class="block text-sm font-medium mb-1 dark:text-gray-300">Tanggal</label>
          <input type="date" v-model="pickedDate" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8]" />
        </div>
      </div>
      <template #footer>
        <div class="flex justify-end space-x-3">
          <button type="button" @click="closeTaskDate" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">Batal</button>
          <button type="button" v-ripple @click="confirmTaskDate" :disabled="!pickedDate" class="px-4 py-2 rounded-lg bg-gradient-to-r from-[#1a73e8] to-[#0d47a1] hover:from-[#1765cc] hover:to-[#0d47a1] text-white shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">Lanjut</button>
        </div>
      </template>
    </Modal>

    <!-- Pekerjaan Pending -->
    <section v-if="user?.role !== 'operator'" class="space-y-6">
      <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/50 dark:border-slate-700/50">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <h3 class="text-xl font-bold text-slate-800 dark:text-slate-200">Pekerjaan Pending</h3>
          </div>
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2 text-sm">
              <label class="text-slate-600 dark:text-slate-400 font-medium">From</label>
              <input
                type="date"
                v-model="todoRange.from"
                class="border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 bg-white dark:bg-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200"
              />
              <label class="text-slate-600 dark:text-slate-400 font-medium">To</label>
              <input
                type="date"
                v-model="todoRange.to"
                class="border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 bg-white dark:bg-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200"
              />
            </div>
            <button
              v-ripple
              class="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 transition-all duration-200 flex items-center space-x-2"
              @click="refreshPending"
            >
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
        <div v-if="loadingPending" class="p-3 text-gray-500">Refreshing…</div>
        <div v-else-if="pendingView.length===0" class="p-3 text-gray-500">Tidak ada pekerjaan pending pada rentang ini.</div>

        <div v-else class="divide-y dark:divide-gray-800">
          <div v-for="rec in pendingView" :key="rec.id" class="p-4 hover:bg-gray-50 dark:hover:bg-gray-700">
            <div class="flex items-start justify-between mb-3">
              <div class="font-semibold text-sm md:text-base">{{ rec.place || '-' }} · {{ rec.date }}</div>
              <div class="text-sm text-gray-500">PIC: {{ rec.created_by || '-' }}</div>
            </div>

            <ul class="mt-2 space-y-2 text-sm">
              <li
                v-for="it in (rec.itemsPending || [])"
                :key="it.id || it.idx"
                class="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 mb-2 last:mb-0 flex items-start justify-between"
              >
                <div class="pr-4 flex-1">
                  <div class="text-sm md:text-base mb-1">#{{ it.idx ?? it.id }} — Machine: <b>{{ it.machine || '-' }}</b>,</div>
                  <div class="text-sm md:text-base">Eq: {{ it.equipment || '-' }} — {{ it.problem || '-' }}</div>
                  <div v-if="it.claimed_by" class="text-xs text-gray-500 mt-1">Diambil oleh: {{ it.claimed_by }}</div>
                </div>
                <div class="flex gap-2 items-center mt-2">
                  <button
                    v-if="!it.claimed_by"
                    :disabled="busyId === (it.id || `${rec.id}:${it.idx}`)"
                    v-ripple
                    class="px-3 py-2 rounded-lg bg-[#1a73e8] text-white text-sm disabled:opacity-60 font-medium"
                    @click="claim(it, rec)"
                  >
                    Kerjakan
                  </button>
                  <button
                    v-else-if="it.claimed_by === me"
                    :disabled="busyId === (it.id || `${rec.id}:${it.idx}`)"
                    v-ripple
                    class="px-3 py-2 rounded-lg bg-[#34a853] text-white text-sm disabled:opacity-60 font-medium"
                    @click="openActionModal(it, rec)"
                  >
                    Selesai
                  </button>
                  <span v-else class="text-xs text-gray-500">Sudah diambil orang lain</span>
                </div>
              </li>
            </ul>

            <div class="mt-3 flex gap-3">
              <button v-ripple class="px-3 py-2 rounded-lg bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-sm font-medium" @click="copy(makePendingText(rec))">Copy</button>
              <button v-ripple class="px-3 py-2 rounded-lg bg-[#25D366] text-white text-sm font-medium" @click="sendText(makePendingText(rec))">Kirim WA</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination for Pekerjaan Pending -->
      <div v-if="pendingView.length > 0 && totalPendingPages > 1" class="flex justify-center items-center gap-2 mt-4 p-3">
        <button v-ripple @click="pendingPage = Math.max(0, pendingPage - 1)" :disabled="pendingPage === 0" class="px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 disabled:opacity-50">
          <
        </button>
        <span class="text-sm">Halaman {{ pendingPage + 1 }} dari {{ totalPendingPages }}</span>
        <button v-ripple @click="pendingPage = Math.min(totalPendingPages - 1, pendingPage + 1)" :disabled="pendingPage >= totalPendingPages - 1" class="px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 disabled:opacity-50">
          >
        </button>
      </div>
    </section>

    <!-- Pekerjaan Pending WO (for teknisi) -->
    <section v-if="isTeknisi" class="space-y-6">
      <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/50 dark:border-slate-700/50">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </div>
            <h3 class="text-xl font-bold text-slate-800 dark:text-slate-200">Pekerjaan Pending WO</h3>
          </div>
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2 text-sm">
              <label class="text-slate-600 dark:text-slate-400 font-medium">From</label>
              <input
                type="date"
                v-model="todoRange.from"
                class="border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 bg-white dark:bg-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
              />
              <label class="text-slate-600 dark:text-slate-400 font-medium">To</label>
              <input
                type="date"
                v-model="todoRange.to"
                class="border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 bg-white dark:bg-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
              />
            </div>
            <button
              v-ripple
              class="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 transition-all duration-200 flex items-center space-x-2"
              @click="refreshWoPending"
            >
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
        <div v-if="loadingWoPending" class="p-3 text-gray-500">Refreshing…</div>
        <div v-else-if="woPendingView.length===0" class="p-3 text-gray-500">Tidak ada WO pending pada rentang ini.</div>

        <div v-else class="divide-y dark:divide-gray-800">
          <div v-for="wo in woPendingView" :key="wo.id" class="p-4 hover:bg-gray-50 dark:hover:bg-gray-700">
            <div class="flex items-start justify-between mb-3">
              <div class="font-semibold text-sm md:text-base">{{ wo.type }}: {{ wo.description }}</div>
              <div class="text-sm text-gray-500">Dibuat: {{ new Date(wo.submitted_at).toLocaleDateString('id-ID') }} oleh {{ wo.submitted_by }}</div>
            </div>

            <div v-if="wo.attachments && wo.attachments.length > 0" class="mb-3">
              <label class="block text-sm font-medium dark:text-gray-300 mb-1">Lampiran:</label>
              <div class="space-y-1">
                <a v-for="att in wo.attachments" :key="att.id" :href="`/uploads/work_orders/${att.filename}`" target="_blank" class="inline-block text-blue-500 text-sm hover:underline bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">{{ att.original_name }}</a>
              </div>
            </div>

            <div class="flex gap-2 items-center mt-2">
              <button
                v-if="wo.status === 'approved'"
                :disabled="busyId === wo.id"
                v-ripple
                class="px-3 py-2 rounded-lg bg-[#1a73e8] text-white text-sm disabled:opacity-60 font-medium"
                @click="startWo(wo.id)"
              >
                Mulai Kerja
              </button>
              <StatusBadge :status="wo.status" />
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination for Pekerjaan Pending WO -->
      <div v-if="woPendingView.length > 0 && totalWoPendingPages > 1" class="flex justify-center items-center gap-2 mt-4 p-3">
        <button v-ripple @click="woPendingPage = Math.max(0, woPendingPage - 1)" :disabled="woPendingPage === 0" class="px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 disabled:opacity-50">
          <
        </button>
        <span class="text-sm">Halaman {{ woPendingPage + 1 }} dari {{ totalWoPendingPages }}</span>
        <button v-ripple @click="woPendingPage = Math.min(totalWoPendingPages - 1, woPendingPage + 1)" :disabled="woPendingPage >= totalWoPendingPages - 1" class="px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 disabled:opacity-50">
          >
        </button>
      </div>
    </section>


    <!-- Tiles -->
    <div v-if="user?.role !== 'operator'" class="grid md:grid-cols-4 gap-6">
      <button
        v-ripple
        class="group relative h-40 rounded-2xl flex flex-col items-center justify-center p-6 shadow-xl text-white bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
        @click="$emit('open-daily')"
      >
        <div class="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <span class="text-6xl mb-3 text-white/90 group-hover:scale-110 transition-transform duration-300">📋</span>
        <div class="text-xl md:text-2xl font-bold text-center relative z-10">DAILY CHECK</div>
        <div class="text-sm opacity-80 mt-1 relative z-10">Pemeriksaan harian</div>
      </button>

      <button
        v-if="!isTeknisi"
        v-ripple
        class="group relative h-40 rounded-2xl flex flex-col items-center justify-center p-6 shadow-xl text-white bg-gradient-to-br from-red-500 via-red-600 to-pink-700 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
        @click="$emit('open-tpm')"
      >
        <div class="absolute inset-0 bg-gradient-to-br from-red-400/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <span class="text-6xl mb-3 text-white/90 group-hover:scale-110 transition-transform duration-300">🛠️</span>
        <div class="text-xl md:text-2xl font-bold text-center relative z-10">TPM</div>
        <div class="text-sm opacity-80 mt-1 relative z-10">Total Productive Maintenance</div>
      </button>

      <button
        v-ripple
        class="group relative h-40 rounded-2xl flex flex-col items-center justify-center p-6 shadow-xl text-white bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
        @click="$emit('open-corrective')"
      >
        <div class="absolute inset-0 bg-gradient-to-br from-emerald-400/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <span class="text-6xl mb-3 text-white/90 group-hover:scale-110 transition-transform duration-300">🔧</span>
        <div class="text-xl md:text-2xl font-bold text-center relative z-10">CORRECTIVE</div>
        <div class="text-sm opacity-80 mt-1 relative z-10">Perbaikan & Pemeliharaan</div>
      </button>

      <button
        v-ripple
        class="group relative h-40 rounded-2xl flex flex-col items-center justify-center p-6 shadow-xl text-white bg-gradient-to-br from-amber-500 via-orange-600 to-red-700 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
        @click="$emit('open-sparepart')"
      >
        <div class="absolute inset-0 bg-gradient-to-br from-amber-400/20 to-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <span class="text-6xl mb-3 text-white/90 group-hover:scale-110 transition-transform duration-300">⚙️</span>
        <div class="text-xl md:text-2xl font-bold text-center relative z-10">SPAREPART</div>
        <div class="text-sm opacity-80 mt-1 relative z-10">Inventori & Stok</div>
      </button>
    </div>

    <div v-if="user?.role !== 'operator'" class="grid md:grid-cols-4 gap-6">
      <button
        v-ripple
        class="group relative h-36 rounded-2xl flex flex-col items-center justify-center p-6 shadow-lg text-white bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-700 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
        @click="$emit('open-export')"
      >
        <div class="absolute inset-0 bg-gradient-to-br from-indigo-400/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <span class="text-5xl mb-2 text-white/90 group-hover:scale-110 transition-transform duration-300">📥</span>
        <div class="font-bold text-lg md:text-xl text-center relative z-10">EXPORT DATA</div>
        <div class="text-sm opacity-80 mt-1 text-center relative z-10">Unduh laporan harian</div>
      </button>

      <button
        v-ripple
        class="group relative h-36 rounded-2xl flex flex-col items-center justify-center p-6 shadow-lg text-white bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
        @click="$emit('open-workorder')"
      >
        <div class="absolute inset-0 bg-gradient-to-br from-violet-400/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <span class="text-5xl mb-2 text-white/90 group-hover:scale-110 transition-transform duration-300">📄</span>
        <div class="font-bold text-lg md:text-xl text-center relative z-10">WORK ORDER</div>
        <div class="text-sm opacity-80 mt-1 text-center relative z-10">Work Order Dashboard</div>
      </button>

      <button
        v-if="isAdmin"
        v-ripple
        class="group relative h-36 rounded-2xl flex flex-col items-center justify-center p-6 shadow-lg text-white bg-gradient-to-br from-slate-500 via-gray-600 to-zinc-700 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
        @click="$emit('open-manage')"
      >
        <div class="absolute inset-0 bg-gradient-to-br from-slate-400/20 to-zinc-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <span class="text-5xl mb-2 text-white/90 group-hover:scale-110 transition-transform duration-300">📝</span>
        <div class="font-bold text-lg md:text-xl text-center relative z-10">KELOLA FORM</div>
        <div class="text-sm opacity-80 mt-1 text-center relative z-10">Tambah/ubah form</div>
      </button>

      <button
        v-if="isAdmin"
        v-ripple
        class="group relative h-36 rounded-2xl flex flex-col items-center justify-center p-6 shadow-lg text-white bg-gradient-to-br from-rose-500 via-red-600 to-pink-700 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
        @click="$emit('open-users')"
      >
        <div class="absolute inset-0 bg-gradient-to-br from-rose-400/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <span class="text-5xl mb-2 text-white/90 group-hover:scale-110 transition-transform duration-300">👥</span>
        <div class="font-bold text-lg md:text-xl text-center relative z-10">KELOLA USER</div>
        <div class="text-sm opacity-80 mt-1 text-center relative z-10">Admin area</div>
      </button>
    </div>

    <!-- Operator Work Order Only -->
    <div v-if="user?.role === 'operator'" class="flex justify-center">
      <button
        v-ripple
        class="group relative h-40 w-80 rounded-2xl flex flex-col items-center justify-center p-6 shadow-xl text-white bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
        @click="$emit('open-workorder')"
      >
        <div class="absolute inset-0 bg-gradient-to-br from-violet-400/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <svg class="w-16 h-16 mb-4 text-white/90 group-hover:scale-110 transition-transform duration-300" fill="currentColor" viewBox="0 0 24 24">
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
        <div class="font-bold text-xl md:text-2xl text-center relative z-10">WORK ORDER</div>
        <div class="text-sm opacity-80 mt-2 text-center relative z-10">Work Order Dashboard</div>
      </button>
    </div>
    </div>
  </div>

  <!-- Modal input action for finishing pending using reusable component -->
  <Modal v-model="showActionModal" title="Tindakan (opsional)">
    <div class="mb-4">
      <textarea
        v-model="actionText"
        rows="4"
        class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] resize-none"
        placeholder="Masukkan tindakan yang dilakukan..."
      ></textarea>
    </div>
    <template #footer>
      <div class="flex justify-end space-x-3">
        <button type="button" @click="closeActionModal" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">Batal</button>
        <button type="button" v-ripple @click="confirmActionModal" class="px-4 py-2 rounded-lg bg-gradient-to-r from-[#1a73e8] to-[#0d47a1] hover:from-[#1765cc] hover:to-[#0d47a1] text-white shadow-lg active:scale-95 transition-all duration-200">Simpan</button>
      </div>
    </template>
  </Modal>
</template>

<script setup>
import { reactive, ref, onMounted, onUnmounted, computed } from 'vue';
import { authFetch, currentUser } from '../lib/auth.js';
import { API_BASE as API } from '../lib/api.js';
import { subscribe } from '../lib/events.js';
import { showToast } from '../lib/toast.js';
import StatusBadge from '../components/StatusBadge.vue';
import Modal from '../components/Modal.vue';
import FacilityManagementLogo from '../components/FacilityManagementLogo.vue';

const props = defineProps({ isAdmin: { type: Boolean, default: false } });
const { isAdmin } = props;
const emit = defineEmits(['open-daily','open-tpm','open-corrective','open-export','open-manage','open-users','go-fill','open-sparepart','open-workorder-perbaikan','open-workorder-improvement','open-workorder']);
const isTeknisi = computed(() => currentUser.value?.role === 'teknisi');
const user = computed(() => currentUser.value);

// ===== Utilities =====
const me = computed(() => currentUser.value?.username || currentUser.value?.email || '');
const headersJSON = { 'Content-Type':'application/json' };

const isDone = (v) => {
  if (v === true || v === 1) return true;
  const s = String(v ?? '').trim().toLowerCase();
  return s === 'done' || s === 'ok' || s === 'selesai' || s === 'finish' || s === 'finished' || s === 'closed';
};
const isUndone = (v) => !isDone(v);

// ===== Pending =====
const todoRange = reactive({ from: '', to: '' });
const pending = ref([]);
const loadingPending = ref(false);
const busyId = ref(null); // disable button saat request jalan
const pendingPage = ref(0);

const pendingView = computed(() => {
  const pageSize = 10;
  const start = pendingPage.value * pageSize;
  const end = start + pageSize;
  return (pending.value || [])
    .map(rec => ({
      ...rec,
      itemsPending: (rec.items || []).filter(it => isUndone(it.status))
    }))
    .filter(rec => rec.itemsPending && rec.itemsPending.length > 0)
    .slice(start, end);
});

const totalPendingPages = computed(() => {
  const pageSize = 10;
  const totalItems = (pending.value || [])
    .map(rec => ({
      ...rec,
      itemsPending: (rec.items || []).filter(it => isUndone(it.status))
    }))
    .filter(rec => rec.itemsPending && rec.itemsPending.length > 0).length;
  return Math.ceil(totalItems / pageSize);
});

// ===== WO Pending =====
const woPending = ref([]);
const loadingWoPending = ref(false);
const woPendingPage = ref(0);

const woPendingView = computed(() => {
  const pageSize = 10;
  const start = woPendingPage.value * pageSize;
  const end = start + pageSize;
  return woPending.value.filter(wo => wo.status === 'approved').slice(start, end);
});

const totalWoPendingPages = computed(() => {
  const pageSize = 10;
  const totalItems = woPending.value.filter(wo => wo.status === 'approved').length;
  return Math.ceil(totalItems / pageSize);
});


async function refreshPending(){
  loadingPending.value = true;
  try {
    const q = new URLSearchParams({ from: todoRange.from, to: todoRange.to });
    if (currentUser.value?.role === 'teknisi' && currentUser.value?.area) q.set('place', currentUser.value.area);

    const url = `${API}/api/corrective?${q.toString()}`;
    console.debug('refreshPending request URL:', url);
    const res = await authFetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(await res.text());
    const json = await res.json();
    const rows = json?.data ?? json ?? [];
    pending.value = Array.isArray(rows) ? rows : [];
  } catch (e) {
    console.error(e);
    pending.value = [];
  } finally {
    loadingPending.value = false;
  }
}

async function refreshWoPending() {
  if (!isTeknisi.value) return;
  loadingWoPending.value = true;
  try {
    const q = new URLSearchParams({ from: todoRange.from, to: todoRange.to });
    const url = `${API}/api/workorder/status/approved?${q.toString()}`;
    const res = await authFetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(await res.text());
    const json = await res.json();
    const rows = json?.data ?? json ?? [];
    woPending.value = Array.isArray(rows) ? rows : [];
    // Fetch details for each WO
    woPending.value.forEach(wo => {
      if (wo.id) {
        fetchWoDetails(wo.id).then(details => {
          Object.assign(wo, details);
        });
      }
    });
  } catch (e) {
    console.error(e);
    woPending.value = [];
  } finally {
    loadingWoPending.value = false;
  }
}

async function fetchWoDetails(id) {
  const res = await authFetch(`${API}/api/workorder/${id}`);
  if (res.ok) {
    return await res.json();
  }
  return {};
}

async function startWo(id) {
  if (!confirm('Mulai kerjakan WO ini?')) return;
  busyId.value = id;
  try {
    const res = await authFetch(`${API}/api/workorder/${id}/start`, { method: 'POST' });
    if (res.ok) {
      showToast('WO dimulai', { type: 'success' });
      refreshWoPending();
    } else {
      showToast('Gagal start', { type: 'error' });
    }
  } catch (e) {
    showToast('Error', { type: 'error' });
  } finally {
    busyId.value = null;
  }
}

// Helper: coba beberapa endpoint sampai berhasil
async function tryEndpoints(candidates){
  let lastErr = 'Request failed';
  for (const c of candidates){
    try{
      const r = await authFetch(c.url, { method: c.method || 'POST', headers: headersJSON, body: JSON.stringify(c.body||{}), cache: 'no-store' });
      if (r.ok) return r;
      lastErr = await r.text();
    }catch(e){ lastErr = String(e); }
  }
  throw new Error(lastErr);
}

async function claim(it, rec){
  console.log('claim() called with:', it, rec);
  const key = it.id || `${rec.id}:${it.idx}`;
  busyId.value = key;
  try{
    const bodyBase = { username: me.value, record_id: rec.id, idx: it.idx };
    const candidates = [
      it.id && { url: `${API}/api/corrective/items/${it.id}/claim`, body: { username: me.value } },
      { url: `${API}/api/corrective/records/${rec.id}/items/${it.idx}/claim`, body: bodyBase },
      { url: `${API}/api/corrective/claim`, body: bodyBase },
    ].filter(Boolean);
    console.log('claim() candidates:', candidates);
    const res = await tryEndpoints(candidates);
    console.log('claim() response:', res);
    // sukses → open modal for action
    openActionModal(it, rec);
  } catch (e) {
    console.error('claim() error:', e);
    showToast(`Gagal klaim: ${e.message || e}`, {type: 'error'});
  } finally {
    busyId.value = null;
  }
}


// ===== PM Tasks =====
const tasks = ref([]);
const loadingTasks = ref(false);

const filteredTasks = computed(() => {
  return tasks.value.filter(t => t.status === 'pending');
});

async function refreshTasks(){
  loadingTasks.value = true;
  try {
    const res = await authFetch(`${API}/api/tpm/tasks?mine=1`, { cache: 'no-store' });
    if (!res.ok) throw new Error(await res.text());
    const json = await res.json();
    tasks.value = Array.isArray(json) ? json : (json?.data ?? []);
  } catch {
    tasks.value = [];
  } finally {
    loadingTasks.value = false;
  }
}


onMounted(() => {
  const d = new Date();
  const today = new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
  todoRange.from = today; todoRange.to = today;
  if (user.value?.role !== 'operator') {
    refreshPending();
    refreshTasks();
  }
  if (isTeknisi.value) {
    refreshWoPending();
  }
  if (isAdmin) {
    refreshApprovals();
  }
});

// ===== TPM Approvals (admin) =====
const approvals = ref([]);
const approvalsLoading = ref(false);

async function refreshApprovals(){
  approvalsLoading.value = true;
  try {
    const res = await authFetch(`${API}/api/tpm/approvals`, { cache: 'no-store' });
    const json = res.ok ? await res.json() : [];
    approvals.value = Array.isArray(json) ? json : (json?.data ?? []);
  } catch {
    approvals.value = [];
  } finally {
    approvalsLoading.value = false;
  }
}
async function approve(a){
  const res = await authFetch(`${API}/api/tpm/approvals/${a.id}/approve`, { method:'POST', cache: 'no-store' });
  if (!res.ok) { showToast(await res.text(), {type: 'error'}); return; }
  refreshApprovals(); refreshTasks();
}

// ===== Modal pilih tanggal TPM =====
const showTaskDate = ref(false);
const pickedTask = ref(null);
const pickedDate = ref('');

// ===== Modal input action for finishing pending =====
const showActionModal = ref(false);
const actionItem = ref(null);
const actionRecord = ref(null);
const actionText = ref('');

function openTaskDate(t){
  pickedTask.value = t;
  const d = new Date();
  pickedDate.value = new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
  showTaskDate.value = true;
}
function closeTaskDate(){ showTaskDate.value=false; pickedTask.value=null; }
function confirmTaskDate(){
  if (!pickedTask.value || !pickedDate.value) { closeTaskDate(); return; }
  emit('go-fill', { formId: pickedTask.value.form_id, machineId: pickedTask.value.machine_id, schedule: pickedTask.value.schedule, date: pickedDate.value });
  closeTaskDate();
}

// ===== Modal input action for finishing pending =====
function openActionModal(it, rec){
  actionItem.value = it;
  actionRecord.value = rec;
  actionText.value = it.action || '';
  showActionModal.value = true;
}
function closeActionModal(){
  showActionModal.value = false;
  actionItem.value = null;
  actionRecord.value = null;
  actionText.value = '';
}
async function confirmActionModal(){
  if (!actionItem.value || !actionRecord.value) {
    closeActionModal();
    return;
  }
  const it = actionItem.value;
  const rec = actionRecord.value;
  const action = actionText.value.trim();
  const now = new Date();
  const hh = String(now.getHours()).padStart(2,'0');
  const mm = String(now.getMinutes()).padStart(2,'0');
  const bodyBase = { record_id: rec.id, idx: it.idx, action, time_end: `${hh}:${mm}` };

  try {
    const candidates = [
      it.id && { url: `${API}/api/corrective/items/${it.id}/done`, body: { action, time_end: `${hh}:${mm}` } },
      { url: `${API}/api/corrective/records/${rec.id}/items/${it.idx}/done`, body: bodyBase },
      { url: `${API}/api/corrective/done`, body: bodyBase },
    ].filter(Boolean);

    await tryEndpoints(candidates);
    await refreshPending();
  } catch (e) {
    showToast(`Gagal menyelesaikan: ${e.message || e}`, {type: 'error'});
  } finally {
    closeActionModal();
    busyId.value = null;
  }
}


// ===== Utils copy / WA =====
async function copy(text){
  try { await navigator.clipboard.writeText(text); showToast('Disalin', {type: 'success'}); } catch { showToast('Gagal menyalin', {type: 'error'}); }
}
function sendText(text){
  const t = encodeURIComponent(text||'');
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const url = isMobile ? `whatsapp://send?text=${t}` : `https://web.whatsapp.com/send?text=${t}`;
  window.open(url, '_blank');
}
function makePendingText(rec){
  const head = `Update SPECIAL PROCESS ${rec?.date || ''}\nPIC: ${rec?.created_by || '-'}`;
  const lines = (rec?.itemsPending || []).map((it, i) => {
    const mark = isDone(it.status) ? '✔' : '✖';
    const sisaTime = it.time_start && it.time_end ? `\nTime : ${it.time_start} - ${it.time_end}` : '';
    return `${i+1}. ${mark} Machine : ${it.machine || '-'}\nEquipment : ${it.equipment || '-'}\nProblem : ${it.problem || '-'}\nAction : ${it.action || '-'}${sisaTime}`;
  });
  return [head, ...lines].join('\n\n');
}

// ===== Init =====
let unsubs = [];
onMounted(() => {
  const d = new Date();
  const today = new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
  todoRange.from = today; todoRange.to = today;
  if (user.value?.role !== 'operator') {
    refreshPending();
    refreshTasks();
  }
  if (isAdmin) {
    refreshApprovals();
  }
  unsubs = [
    subscribe('tpm_approved', () => { if (user.value?.role !== 'operator') refreshTasks(); if (isAdmin) refreshApprovals(); }),
    subscribe('assignment_changed', () => { if (user.value?.role !== 'operator') refreshTasks(); }),
    subscribe('submission_created', () => { if (user.value?.role !== 'operator') refreshTasks(); }),
    subscribe('submission_updated', () => { if (user.value?.role !== 'operator') refreshTasks(); }),
    subscribe('submission_deleted', () => { if (user.value?.role !== 'operator') refreshTasks(); })
  ];
});

onUnmounted(() => { unsubs.forEach(fn => fn()); unsubs=[]; });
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
