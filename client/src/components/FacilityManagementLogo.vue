<template>
  <div class="flex flex-col items-center gap-3">
    <!-- Roof (SVG) with soft gray outline -->
    <svg width="150" height="60" viewBox="0 0 300 120" aria-label="roof"
      class="drop-shadow-sm">
      <g fill="#6b7280" stroke="#9ca3af" stroke-width="3" stroke-linejoin="round">
        <path d="M30 70 L150 20 L230 70 L230 40 L260 40 L260 90 L30 90 Z" />
      </g>
    </svg>

    <!-- Grid of tools -->
    <div class="grid grid-cols-3 gap-2">
      <!-- Row 1 -->
      <div class="w-12 h-12 rounded-lg border-2 border-gray-300 bg-orange-500 grid place-items-center">
        <span class="material-symbols-outlined icon tool-icon text-white">handyman</span>
      </div>
      <div class="w-12 h-12 rounded-lg border-2 border-gray-300 bg-sky-700 grid place-items-center">
        <span class="material-symbols-outlined icon tool-icon text-white">plumbing</span>
      </div>
      <div class="w-12 h-12 rounded-lg border-2 border-gray-300 bg-orange-400 grid place-items-center">
        <span class="material-symbols-outlined icon tool-icon text-white">electrical_services</span>
      </div>
      <!-- Row 2 -->
      <div class="w-12 h-12 rounded-lg border-2 border-gray-300 bg-emerald-600 grid place-items-center">
        <span class="material-symbols-outlined icon tool-icon text-white">cleaning_services</span>
      </div>
      <div class="w-12 h-12 rounded-lg border-2 border-gray-300 bg-sky-600 grid place-items-center">
        <span class="material-symbols-outlined icon tool-icon text-white">build</span>
      </div>
      <div class="w-12 h-12 rounded-lg border-2 border-gray-300 bg-transparent grid place-items-center border-dashed">
        <!-- empty cell -->
      </div>
    </div>

    <!-- Text -->
    <div class="text-center select-none">
      <div class="text-5xl font-black text-white drop-shadow-lg" style="font-family: 'Calibri', sans-serif;">FACILITY</div>
      <div class="mt-2 text-2xl font-bold text-white" style="font-family: 'Calibri', sans-serif;">MANAGEMENT</div>
    </div>
  </div>
</template>

<script setup>
// No props or logic needed for this component
</script>

<style scoped>
.icon {
  font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
/* Make the icon scale nicely inside the square */
.tool-icon {
  font-size: 21px;
  line-height: 1;
}
</style>