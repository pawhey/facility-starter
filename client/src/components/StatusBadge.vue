<template>
  <div
    class="inline-flex items-center gap-2 text-xs font-medium px-2.5 py-1 rounded-full ring-1 shadow-sm select-none"
    :class="badgeClass"
    :title="tooltip"
  >
    <component :is="iconComp" class="w-4 h-4" />
    <span>{{ label }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, default: '' },
  kind: { type: String, default: 'generic' } // e.g. 'tpm', 'spare', 'generic'
})

// icon components (inline minimal SVGs)
const IconCheck = {
  template: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='currentColor'><path fill-rule='evenodd' d='M2.25 12a9.75 9.75 0 1119.5 0 9.75 9.75 0 01-19.5 0zm14.03-2.78a.75.75 0 10-1.06-1.06l-4.72 4.72-1.72-1.72a.75.75 0 10-1.06 1.06l2.25 2.25c.3.3.79.3 1.06 0l5.25-5.25z' clip-rule='evenodd'/></svg>`
}
const IconClock = {
  template: `<svg class='animate-pulse' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='currentColor'><path d='M12 6a.75.75 0 01.75.75V12l3 1.8a.75.75 0 11-.75 1.3l-3.375-2.025A.75.75 0 0111.25 12V6.75A.75.75 0 0112 6z'/><path fill-rule='evenodd' d='M12 2.25a9.75 9.75 0 100 19.5 9.75 9.75 0 000-19.5zM3.75 12a8.25 8.25 0 1116.5 0 8.25 8.25 0 01-16.5 0z' clip-rule='evenodd'/></svg>`
}
const IconTime = {
  template: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='currentColor'><path fill-rule='evenodd' d='M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm.75 5.25a.75.75 0 00-1.5 0v5.25c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5H12.75V7.5z' clip-rule='evenodd'/></svg>`
}
const IconUp = {
  template: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='currentColor'><path d='M6 14l6-6 6 6H6z'/></svg>`
}
const IconDown = {
  template: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='currentColor'><path d='M6 10l6 6 6-6H6z'/></svg>`
}

const norm = computed(() => String(props.status || '').trim().toLowerCase())

const map = computed(() => {
  // Standard mapping across app
  // tpm: pending/submitted/done
  // spare: in/out
  // generic: ok/warn/error/open/closed/pending/done
  switch (props.kind) {
    case 'tpm':
      return {
        pending: { label: 'Belum Selesai', cls: 'bg-gradient-to-r from-orange-400 to-orange-600 text-white ring-orange-500/30 shadow-orange-500/20', icon: IconTime, tip: 'Belum dikerjakan' },
        late: { label: 'Terlambat', cls: 'bg-gradient-to-r from-rose-400 to-red-600 text-white ring-rose-500/30 shadow-rose-500/20', icon: IconTime, tip: 'Lewat target' },
        submitted: { label: 'Menunggu approval', cls: 'bg-gradient-to-r from-amber-300 to-yellow-500 text-gray-900 ring-amber-500/30 shadow-amber-500/20', icon: IconClock, tip: 'Menunggu approval admin' },
        done: { label: 'Selesai', cls: 'bg-gradient-to-r from-emerald-500 to-green-600 text-white ring-emerald-500/30 shadow-emerald-500/20', icon: IconCheck, tip: 'Sudah disetujui' }
      }
    case 'spare':
      return {
        in: { label: 'Input', cls: 'bg-gradient-to-r from-emerald-400 to-green-500 text-white ring-emerald-500/30 shadow-emerald-500/20', icon: IconUp, tip: 'Barang masuk' },
        out: { label: 'Output', cls: 'bg-gradient-to-r from-rose-400 to-red-600 text-white ring-rose-500/30 shadow-rose-500/20', icon: IconDown, tip: 'Barang keluar' }
      }
    default:
      return {
        ok: { label: 'OK', cls: 'bg-gradient-to-r from-emerald-400 to-green-500 text-white ring-emerald-500/30 shadow-emerald-500/20', icon: IconCheck, tip: 'Berhasil' },
        warn: { label: 'Perlu Perhatian', cls: 'bg-gradient-to-r from-amber-300 to-yellow-500 text-gray-900 ring-amber-500/30 shadow-amber-500/20', icon: IconClock, tip: 'Butuh tindakan' },
        error: { label: 'Gagal', cls: 'bg-gradient-to-r from-rose-400 to-red-600 text-white ring-rose-500/30 shadow-rose-500/20', icon: IconTime, tip: 'Terjadi kesalahan' },
        pending: { label: 'Pending', cls: 'bg-gradient-to-r from-orange-400 to-orange-600 text-white ring-orange-500/30 shadow-orange-500/20', icon: IconTime, tip: 'Belum selesai' },
        submitted: { label: 'Menunggu Approval', cls: 'bg-gradient-to-r from-amber-300 to-yellow-500 text-gray-900 ring-amber-500/30 shadow-amber-500/20', icon: IconClock, tip: 'Menunggu persetujuan' },
        approved: { label: 'Approved', cls: 'bg-gradient-to-r from-blue-400 to-blue-600 text-white ring-blue-500/30 shadow-blue-500/20', icon: IconCheck, tip: 'Sudah disetujui' },
        in_progress: { label: 'Sedang Dikerjakan', cls: 'bg-gradient-to-r from-purple-400 to-purple-600 text-white ring-purple-500/30 shadow-purple-500/20', icon: IconTime, tip: 'Sedang dalam proses' },
        done: { label: 'Selesai', cls: 'bg-gradient-to-r from-emerald-500 to-green-600 text-white ring-emerald-500/30 shadow-emerald-500/20', icon: IconCheck, tip: 'Selesai' }
      }
  }
})

const current = computed(() => map.value[norm.value] || { label: props.status, cls: 'bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100 ring-gray-400/20', icon: IconTime, tip: '' })
const label = computed(() => current.value.label)
const badgeClass = computed(() => current.value.cls)
const tooltip = computed(() => current.value.tip)
const iconComp = computed(() => current.value.icon)
</script>
