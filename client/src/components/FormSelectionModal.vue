<template>
  <Modal :modelValue="visible" @update:modelValue="$emit('close')" :disableHeaderClose="true" class="max-w-2xl">
    <template #header>
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Pilih Form untuk {{ area }}
        </h2>
        <button v-ripple @click="$emit('close')" class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
    </template>

    <div v-if="forms.length === 0" class="text-center py-8">
      <svg class="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
      </svg>
      <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
        Tidak ada form untuk area {{ area }}
      </h3>
      <p class="text-gray-500 dark:text-gray-400 mb-6">
        Buat form baru atau kelola form yang ada untuk area ini.
      </p>
      <button v-ripple @click="$emit('manage-forms')" class="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 font-medium">
        Kelola Form
      </button>
    </div>

    <div v-else class="space-y-4">
      <p class="text-gray-600 dark:text-gray-400 mb-4">
        Pilih form yang ingin digunakan untuk area {{ area }}:
      </p>

      <div class="space-y-3 max-h-96 overflow-y-auto">
        <div v-for="form in forms" :key="form.id"
             class="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <h3 class="font-semibold text-gray-900 dark:text-gray-100">{{ form.name }}</h3>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ form.description || 'Tidak ada deskripsi' }}</p>
              <div class="flex items-center gap-2 mt-2">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  {{ form.type.toUpperCase() }}
                </span>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  {{ form.area }}
                </span>
              </div>
            </div>
            <button v-ripple @click="$emit('select-form', form.id)"
                    class="ml-4 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 text-sm font-medium flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              Pilih
            </button>
          </div>
        </div>
      </div>

      <div class="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
        <button v-ripple @click="$emit('manage-forms')" class="px-4 py-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium transition-colors">
          Kelola Form
        </button>
        <button v-ripple @click="$emit('close')" class="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 font-medium transition-colors">
          Batal
        </button>
      </div>
    </div>
  </Modal>
</template>

<script setup>
import Modal from './Modal.vue';

defineProps({
  visible: { type: Boolean, default: false },
  forms: { type: Array, default: () => [] },
  area: { type: String, default: '' }
});

defineEmits(['close', 'select-form', 'manage-forms']);
</script>

<style scoped>
/* Additional styles if needed */
</style>