<template>
  <input class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500" :required="field?.required" :placeholder="field?.placeholder || ''" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)"/>
</template>

<script setup>
defineProps({ modelValue: { type: [String, Number], default: '' }, field: { type: Object, default: () => ({}) } });
defineEmits(['update:modelValue']);
</script>
