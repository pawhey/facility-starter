<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4">
    <div class="max-w-4xl mx-auto space-y-8">
      <header class="text-center p-8 animate-fade-in-up">
        <div class="mx-auto w-40 h-40 rounded-full bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 flex items-center justify-center shadow-2xl transform hover:scale-105 transition-transform duration-300">
          <span class="text-5xl mb-2 text-white/90 group-hover:scale-110 transition-transform duration-300">📄</span>
        </div>
        <h1 class="mt-6 text-4xl md:text-5xl font-bold text-white tracking-tight" style="text-shadow: -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000;">
          WORK ORDER DASHBOARD
        </h1>
      </header>

      <div class="grid md:grid-cols-2 gap-8">
        <button
          v-ripple
          class="group relative h-48 rounded-2xl flex flex-col items-center justify-center p-8 shadow-xl text-white bg-gradient-to-br from-rose-500 via-red-500 to-pink-600 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
          @click="$emit('open-workorder-perbaikan')"
        >
          <div class="absolute inset-0 bg-gradient-to-br from-rose-400/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <svg class="w-16 h-16 mb-4 text-white/90 group-hover:scale-110 transition-transform duration-300" fill="currentColor" viewBox="0 0 24 24">
            <path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/>
          </svg>
          <div class="text-2xl md:text-3xl font-bold text-center relative z-10">WO PERBAIKAN</div>
          <div class="text-sm opacity-90 mt-2 relative z-10">Kelola perbaikan mesin dan peralatan</div>
        </button>

        <button
          v-ripple
          class="group relative h-48 rounded-2xl flex flex-col items-center justify-center p-8 shadow-xl text-white bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
          @click="$emit('open-workorder-improvement')"
        >
          <div class="absolute inset-0 bg-gradient-to-br from-emerald-400/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <svg class="w-16 h-16 mb-4 text-white/90 group-hover:scale-110 transition-transform duration-300" fill="currentColor" viewBox="0 0 24 24">
            <path d="M13 7h8v6h-8z"/>
            <path d="M13 12h8v6h-8z"/>
            <path d="M2 7h8v6H2z"/>
            <path d="M2 12h8v6H2z"/>
            <path d="M9 2v2H7V2H5v2H3V2H1v4h20V2h-2v2h-2V2h-2v2h-2V2z"/>
          </svg>
          <div class="text-2xl md:text-3xl font-bold text-center relative z-10">WO IMPROVEMENT</div>
          <div class="text-sm opacity-90 mt-2 relative z-10">Optimalkan proses dan sistem kerja</div>
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
const emit = defineEmits(['open-workorder-perbaikan', 'open-workorder-improvement']);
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