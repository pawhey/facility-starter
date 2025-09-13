<template>
  <div class="inline-flex rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700 shadow-sm">
    <button type="button" class="px-3 py-1" :class="modelValue===true ? 'bg-[#34a853] text-white' : 'bg-white dark:bg-[#1e1e1e] dark:text-gray-200 hover:bg-gray-50'" @click="$emit('update:modelValue', true)">OK</button>
    <button type="button" class="px-3 py-1 border-l dark:border-gray-700" :class="modelValue===false ? 'bg-[#ea4335] text-white' : 'bg-white dark:bg-[#1e1e1e] dark:text-gray-200 hover:bg-gray-50'" @click="$emit('update:modelValue', false)">NG</button>
  </div>
</template>

<script setup>
defineProps({ modelValue: { type: [Boolean, null], default: null }, field: { type: Object, default: () => ({}) } });
defineEmits(['update:modelValue']);
</script>
