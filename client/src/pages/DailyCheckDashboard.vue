<template>
  <div class="space-y-6 px-2">
    <div class="w-full">
      <transition-group name="stagger" tag="div" class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
        <button v-for="(area, index) in areas" :key="area.name" v-ripple
                :style="{ animationDelay: `${index * 0.15}s` }"
                :class="area.class"
                class="w-full h-56 rounded-xl text-white text-2xl font-bold shadow-lg hover:scale-105 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in"
                @click="console.log('Button clicked for', area.name); select(area.name)">
          <div class="flex flex-col items-center justify-center h-full">
            <span v-if="area.icon === 'utility'" class="text-6xl mb-3">⚡</span>
            <span v-else-if="area.icon === 'process'" class="text-6xl mb-3">🔬</span>
            <span v-else-if="area.icon === 'wwtp'" class="text-6xl mb-3">💧</span>
            {{ area.name }}
          </div>
        </button>
      </transition-group>
    </div>

    <FormSelectionModal
      :visible="modalVisible"
      :forms="areaForms"
      :area="selectedArea"
      @close="closeModal"
      @select-form="onFormSelected"
      @manage-forms="navigateToManageForms"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { authFetch } from '../lib/auth.js';
import { API_BASE as API } from '../lib/api.js';
import { showToast } from '../lib/toast.js';
import FormSelectionModal from '../components/FormSelectionModal.vue';

const props = defineProps({ forms: { type: Array, default: () => [] }, mode: { type: String, default: 'fill' } });
const emit = defineEmits(['go-fill','go-export', 'navigate-to-manage-forms']);

const areas = [
  {
    name: 'UTILITY',
    class: 'bg-gradient-to-br from-[#4CAF50] to-[#388E3C]',
    icon: 'utility'
  },
  {
    name: 'SPECIAL PROCESS',
    class: 'bg-gradient-to-br from-[#2196F3] to-[#1976D2]',
    icon: 'process'
  },
  {
    name: 'WWTP',
    class: 'bg-gradient-to-br from-[#FF9800] to-[#F57C00]',
    icon: 'wwtp'
  }
];

// Modal state
const modalVisible = ref(false);
const selectedArea = ref('');
const areaForms = ref([]);

watch(modalVisible, (newVal) => {
  console.log('modalVisible changed to:', newVal);
});

async function select(areaName){
  console.log('select called with areaName:', areaName);
  selectedArea.value = areaName;
  console.log('selectedArea set to:', selectedArea.value);
  try {
    const url = `${API}/api/forms?type=daily&area=${encodeURIComponent(areaName)}`;
    console.log('Fetching URL:', url);
    const res = await authFetch(url);
    console.log('Response status:', res.status, 'ok:', res.ok);
    if (res.ok) {
      const forms = await res.json();
      console.log('Forms received:', forms);
      areaForms.value = forms;

      if (forms.length === 0) {
        console.log('No forms, showing toast');
        showToast(`Tidak ada form untuk area ${areaName}. <button onclick="this.dispatchEvent(new CustomEvent('manage-forms'))" class="underline">Kelola Form</button>`, {
          type: 'error',
          duration: 5000
        });
        // Listen for the custom event to navigate
        document.addEventListener('manage-forms', navigateToManageForms, { once: true });
      } else if (forms.length === 1) {
        console.log('One form, emitting go-fill or go-export');
        // Proceed directly with the single form
        const form = forms[0];
        if (props.mode === 'export') emit('go-export', form.id);
        else emit('go-fill', form.id);
      } else {
        console.log('Multiple forms, setting modalVisible to true');
        // Show modal for multiple forms
        modalVisible.value = true;
      }
    } else {
      console.log('Response not ok, showing error toast');
      showToast('Gagal memuat form', { type: 'error' });
    }
  } catch (error) {
    console.log('Error in select:', error);
    showToast('Terjadi kesalahan saat memuat form', { type: 'error' });
  }
}

function closeModal() {
  modalVisible.value = false;
  areaForms.value = [];
  selectedArea.value = '';
}

function onFormSelected(formId) {
  closeModal();
  if (props.mode === 'export') emit('go-export', formId);
  else emit('go-fill', formId);
}

function navigateToManageForms() {
  closeModal();
  emit('navigate-to-manage-forms', { area: selectedArea.value, type: 'daily' });
}
</script>


<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}

.stagger-enter-active {
  animation: fadeIn 0.5s ease-out;
}

.stagger-enter {
  opacity: 0;
  transform: translateY(20px);
}

.stagger-enter-to {
  opacity: 1;
  transform: translateY(0);
}

.stagger-leave-active {
  animation: fadeIn 0.3s ease-in reverse;
}
</style>
