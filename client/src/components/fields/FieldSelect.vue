<template>
  <select class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] dark:text-gray-100" :required="field?.required" :value="modelValue" @change="$emit('update:modelValue', $event.target.value)">
    <option value="">-- pilih --</option>
    <option v-for="opt in options" :key="opt" :value="opt">{{ opt }}</option>
  </select>
</template>

<script setup>
import { computed } from 'vue';
const props = defineProps({ modelValue: { type: String, default: '' }, field: { type: Object, default: () => ({}) } });
defineEmits(['update:modelValue']);
const options = computed(() => {
  const raw = props.field?.options;
  if (!raw) return [];
  try { return Array.isArray(raw) ? raw : JSON.parse(raw || '[]') } catch { return [] }
});
</script>
