<template>
  <transition name="modal" appear>
    <div v-if="modelValue" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" @click.self="$emit('update:modelValue', false)">
      <div class="bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-2xl max-w-md w-full mx-4 border border-gray-200 dark:border-gray-800 transform transition-all">
        <div class="flex justify-between items-center p-6 pb-4 border-b border-gray-200 dark:border-gray-700">
          <slot name="header">
            <h3 class="font-medium text-lg text-gray-900 dark:text-gray-100">{{ title }}</h3>
          </slot>
          <button v-if="!disableHeaderClose" @click="$emit('update:modelValue', false)" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-xl leading-none font-bold">&times;</button>
        </div>
        <div class="p-6">
          <slot></slot>
        </div>
        <div v-if="$slots.footer" class="flex justify-end space-x-3 p-6 pt-0 border-t border-gray-200 dark:border-gray-700">
          <slot name="footer"></slot>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
defineProps({
  modelValue: Boolean,
  title: String,
  disableHeaderClose: {
    type: Boolean,
    default: false
  }
});
defineEmits(['update:modelValue']);
</script>

<style scoped>
.modal-enter-active, .modal-leave-active {
  transition: all 0.3s ease;
}
.modal-enter-from, .modal-leave-to {
  opacity: 0;
  transform: translateY(-50px) scale(0.95);
}
.modal-enter-to, .modal-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}
</style>