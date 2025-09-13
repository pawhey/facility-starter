<template>
  <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center p-4 animate-glitch-in" @click.self="onCancel">
    <div class="bg-black/80 backdrop-blur-sm rounded-2xl p-6 max-w-md w-full border-2 border-cyan-400/30 shadow-2xl animate-pulse-slow relative overflow-hidden" style="box-shadow: 0 0 50px rgba(0, 255, 255, 0.5);">
      <!-- Glitch overlay -->
      <div class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 to-blue-500 animate-scanline"></div>
      <div class="text-center">
        <h3 class="text-2xl font-mono text-cyan-400 mb-4 animate-glow" style="text-shadow: 0 0 10px rgba(0, 255, 255, 0.8);">CONFIRM DELETE</h3>
        <p class="text-gray-300 mb-6 font-mono leading-relaxed">{{ message }}</p>
        <div class="flex gap-4 justify-center">
          <button
            v-ripple
            @click="onConfirm"
            class="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white font-mono font-bold hover:from-red-700 hover:to-red-900 active:scale-95 transition-all duration-200 shadow-lg"
            :style="{ boxShadow: '0 0 20px rgba(239, 68, 68, 0.6)' }"
          >
            OK
          </button>
          <button
            v-ripple
            @click="onCancel"
            class="px-6 py-3 rounded-xl bg-gradient-to-r from-gray-600 to-gray-800 text-white font-mono font-bold hover:from-gray-700 hover:to-gray-900 active:scale-95 transition-all duration-200 shadow-lg"
            :style="{ boxShadow: '0 0 20px rgba(107, 114, 128, 0.6)' }"
          >
            CANCEL
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  visible: Boolean,
  message: String
});

const emit = defineEmits(['confirm', 'cancel']);

function onConfirm() {
  emit('confirm');
}

function onCancel() {
  emit('cancel');
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');

:deep(.font-mono) {
  font-family: 'Orbitron', monospace !important;
}

@keyframes glitch-in {
  0% {
    opacity: 0;
    transform: scale(0.8) rotate(5deg);
  }
  50% {
    transform: scale(1.1) rotate(-5deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(0);
  }
}

.animate-glitch-in {
  animation: glitch-in 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
}

@keyframes glow {
  0%, 100% { text-shadow: 0 0 10px rgba(0, 255, 255, 0.8); }
  50% { text-shadow: 0 0 20px rgba(0, 255, 255, 1), 0 0 30px rgba(0, 255, 255, 0.5); }
}

.animate-glow {
  animation: glow 2s ease-in-out infinite;
}

@keyframes scanline {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.animate-scanline {
  animation: scanline 2s linear infinite;
}

@keyframes pulse-slow {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

.animate-pulse-slow {
  animation: pulse-slow 3s ease-in-out infinite;
}
</style>