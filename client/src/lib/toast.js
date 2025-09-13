import { ref } from 'vue';
import { playSuccessSound, playErrorSound } from './sound.js';
export const toasts = ref([]);

export function showToast(message, { type = 'success', timeout = 3000 } = {}) {
  const id = Math.random().toString(36).slice(2);
  toasts.value.push({ id, message, type });
  if (type === 'success') {
    playSuccessSound();
  } else {
    playErrorSound();
  }
  if (timeout > 0) setTimeout(() => dismissToast(id), timeout);
}

export function dismissToast(id){
  toasts.value = toasts.value.filter(t => t.id !== id);
}

