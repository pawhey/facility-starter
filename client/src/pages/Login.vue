<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-8">
    <div class="w-full max-w-sm">
      <!-- Logo/Icon Section -->
      <div class="text-center mb-8">
        <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#1a73e8] to-[#4285f4] flex items-center justify-center shadow-lg">
          <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-white mb-2">FACILITY</h1>
        <p class="text-white/80 text-sm">Masuk untuk melanjutkan</p>
      </div>

      <!-- Login Form -->
      <form class="backdrop-blur-md bg-white/10 rounded-2xl p-8 border border-white/20 shadow-2xl" @submit.prevent="doLogin">
        <div class="space-y-6">
          <!-- Username Field -->
          <div>
            <label class="block text-sm font-medium text-white mb-2">Username</label>
            <div class="relative">
              <input v-model="username" autocomplete="username"
                     class="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-200"
                     placeholder="Masukkan username" />
              <svg class="absolute right-3 top-3.5 w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
            </div>
          </div>

          <!-- Password Field -->
          <div>
            <label class="block text-sm font-medium text-white mb-2">Password</label>
            <div class="relative">
              <input v-model="password" type="password" autocomplete="current-password"
                     class="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-200"
                     placeholder="Masukkan password" @keyup.enter="doLogin" />
              <svg class="absolute right-3 top-3.5 w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
              </svg>
            </div>
          </div>

          <!-- Login Button -->
          <button type="submit" v-ripple
                  class="w-full py-3 px-4 bg-gradient-to-r from-[#1a73e8] to-[#4285f4] hover:from-[#1765cc] hover:to-[#3b82f6] text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg">
            Masuk
          </button>
        </div>
      </form>

      <!-- Connection Status (Minimal) -->
      <div class="mt-6 text-center">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
          <div class="w-2 h-2 rounded-full" :class="api.ok ? 'bg-green-400' : 'bg-red-400'"></div>
          <span class="text-xs text-white/80">{{ api.ok ? 'Terhubung' : 'Tidak Terhubung' }}</span>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { login, currentUser } from '../lib/auth.js';
import { showToast } from '../lib/toast.js';
import { API_BASE as API } from '../lib/api.js';

const username = ref('');
const password = ref('');
const api = ref({ url: API + '/health', ok: null, msg: '' });
const host = window.location.hostname;
const uiPort = window.location.port || '5173';

async function doLogin(){
  try {
    await login({ username: username.value.trim(), password: password.value });
    showToast(`Selamat datang, ${currentUser.value?.username || 'User'}!`, { type:'success' });
  } catch (e) {
    showToast(e.message || 'Login gagal', { type:'error' });
  }
}

async function checkConn(){
  api.value.ok = null; api.value.msg = 'Menguji koneksi...';
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(api.value.url, { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) { api.value.ok = false; api.value.msg = `HTTP ${res.status}`; return; }
    const data = await res.json().catch(() => ({}));
    api.value.ok = !!data.ok; api.value.msg = api.value.ok ? 'Terhubung' : 'Respons tidak valid';
  } catch (err) {
    api.value.ok = false; api.value.msg = (err?.name === 'AbortError') ? 'Timeout. Cek firewall/router.' : String(err);
  }
}

onMounted(() => checkConn());
</script>

<style scoped>
/* Glassmorphism effects for modern look */
.backdrop-blur-md {
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
}

/* Enhanced form styling */
form {
  position: relative;
  animation: slideIn 0.6s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Input focus enhancements */
input:focus {
  transform: translateY(-1px);
  box-shadow: 0 4px 20px rgba(255, 255, 255, 0.1);
}

/* Button hover effects */
button:hover {
  box-shadow: 0 8px 25px rgba(26, 115, 232, 0.4);
}

/* Logo animation */
.w-16 {
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
}

/* Connection status indicator */
.w-2 {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}


/* Responsive adjustments */
@media (max-width: 640px) {
  .max-w-sm {
    max-width: 90%;
  }

  form {
    padding: 1.5rem;
  }
}
</style>
