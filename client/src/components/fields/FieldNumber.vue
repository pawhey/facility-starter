<template>
  <div>
    <input type="number" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
      :class="outOfRange ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''"
      :min="field?.min ?? undefined" :max="field?.max ?? undefined" :required="field?.required"
      :value="modelValue" @input="$emit('update:modelValue', $event.target.value)"/>
    <p v-if="outOfRange" class="text-xs text-red-600 mt-1">Nilai di luar batas ({{ field.min }} - {{ field.max }})</p>
  </div>
  
</template>

<script setup>
import { computed } from 'vue';
const props = defineProps({ modelValue: { type: [String, Number], default: '' }, field: { type: Object, default: () => ({}) } });
defineEmits(['update:modelValue']);
const outOfRange = computed(() => {
  const v = Number(props.modelValue);
  if (Number.isNaN(v)) return false;
  const minOk = props.field?.min == null || v >= Number(props.field.min);
  const maxOk = props.field?.max == null || v <= Number(props.field.max);
  return !(minOk && maxOk);
});
</script>
