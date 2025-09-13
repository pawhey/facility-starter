<template>
  <div class="fixed bottom-5 left-5 z-50 space-y-2">
    <transition-group name="slide-up" tag="div">
      <div v-for="t in toasts" :key="t.id" class="min-w-[240px] max-w-sm px-4 py-3 rounded-lg shadow-lg text-white flex items-start gap-3 active:scale-[0.98] transition"
           :class="t.type==='error' ? 'bg-red-500 animate-shake' : (t.type==='warn' ? 'bg-amber-500 animate-pulse' : 'bg-green-500 animate-bounce')"
           @click="dismissToast(t.id)">
        <div class="w-5 h-5 flex-shrink-0 flex items-center justify-center mt-0.5">
          <span v-if="t.type==='success'" class="text-lg animate-spin">✓</span>
          <span v-if="t.type==='error'" class="text-lg">✕</span>
          <span v-if="t.type==='warn'" class="text-lg">⚠</span>
        </div>
        <span class="text-sm flex-1">{{ t.message }}</span>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { toasts, dismissToast } from '../lib/toast.js';
</script>

<style>
.slide-up-enter-from, .slide-up-leave-to { opacity: 0; transform: translateY(8px); }
.slide-up-enter-active, .slide-up-leave-active { transition: all .2s ease-out; }

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}
.animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
</style>

