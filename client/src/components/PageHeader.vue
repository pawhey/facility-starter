<template>
  <header :class="[
    'shadow-lg rounded-xl p-3 md:p-4 mb-4 md:mb-6 flex items-center gap-3 z-10 relative',
    title === 'Dashboard'
      ? 'bg-white text-gray-800 border border-gray-200 outline outline-4 outline-gray-500'
      : 'bg-gradient-to-r from-[#1a73e8] to-[#0b5bd3] text-white'
  ]">
    <!-- Back button -->
    <button
      v-if="showBack"
      @click="$emit('back')"
      :class="[
        'p-2 rounded-full transition-colors flex items-center justify-center w-10 h-10',
        title === 'Dashboard'
          ? 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          : 'bg-white/20 hover:bg-white/30 text-white'
      ]"
      title="Back"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="w-5 h-5">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
    </button>

    <!-- Title -->
    <div class="absolute inset-y-0 left-1/2 flex items-center -translate-x-1/2 pointer-events-none">
      <div :class="['text-center', title === 'Dashboard' ? 'text-gray-800' : 'text-white']">
        <h1 v-if="title !== 'Dashboard'" class="text-lg md:text-xl font-bold">
          <slot>{{ title }}</slot>
        </h1>
        <img v-else class="h-6 md:h-8 mx-auto" src="data:image/png;base64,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" alt="Dashboard" />
      </div>
    </div>

    <!-- Home button -->
    <button
      v-if="showHome"
      @click="$emit('home')"
      :class="[
        'p-2 rounded-full transition-colors flex items-center justify-center w-10 h-10 ml-auto',
        title === 'Dashboard'
          ? 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          : 'bg-white/20 hover:bg-white/30 text-white'
      ]"
      title="Home"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="w-5 h-5">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    </button>

    <!-- Logout button (only on dashboard) -->
    <button
      v-if="showLogout"
      @click="$emit('logout')"
      :class="[
        'p-2 rounded-full transition-colors flex items-center justify-center w-10 h-10 ml-auto',
        title === 'Dashboard'
          ? 'bg-red-100 hover:bg-red-200 text-red-600'
          : 'bg-red-500/20 hover:bg-red-500/30 text-white'
      ]"
      title="Logout"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="w-5 h-5">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
      </svg>
    </button>
  </header>
</template>

<script setup>
import FacilityManagementLogo from './FacilityManagementLogo.vue'

const props = defineProps({
  title: { type: String, default: '' },
  showBack: { type: Boolean, default: true },
  showHome: { type: Boolean, default: true },
  showLogout: { type: Boolean, default: false }
});
</script>
