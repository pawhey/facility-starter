<template>
  <div class="space-y-6 animate-fade-in-up">
    <div class="space-y-6">
      <div class="p-4 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm">
        <div class="flex items-center justify-between mb-2">
          <h3 class="font-medium">Daftar User</h3>
          <button v-ripple class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#1a73e8] to-[#0d47a1] hover:from-[#1765cc] hover:to-[#0d47a1] text-white shadow-lg active:scale-95 transition-all duration-200" @click="showAddUserModal = true">
            Tambah User
          </button>
        </div>
        <table class="min-w-full text-sm">
          <thead>
            <tr class="bg-[#f8f9fa] dark:bg-[#1e1e1e] dark:text-gray-200">
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Username</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">NIK</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Role</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Area</th>
              <th class="border dark:border-gray-700 px-3 py-1"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in users" :key="u.id" class="hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors duration-150" :class="{ 'bg-gray-50 dark:bg-[#1a1a1a]': $index % 2 === 0 }">
              <td class="border dark:border-gray-700 px-3 py-1">{{ u.username }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">{{ u.nik || '-' }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">{{ u.role }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">{{ u.area || '-' }}</td>
              <td class="border dark:border-gray-700 px-3 py-1 text-right space-x-2">
                <button v-ripple class="px-3 py-1 rounded bg-blue-500 text-white hover:bg-blue-600 active:scale-95 transition-all duration-150" @click="editUser(u)">Edit</button>
                <button v-ripple class="px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#262626] active:scale-95 transition-all duration-150" @click="changePassword(u)">Ubah Password</button>
                <button v-ripple class="px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-[#262626] active:scale-95 transition-all duration-150" @click="removeUser(u)">Hapus</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="p-4 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm">
        <div class="flex items-center justify-between mb-2">
          <h3 class="font-medium">Riwayat Login/Logout</h3>
          <div class="text-sm text-gray-600 dark:text-gray-400">
            Halaman {{ loginLogsPagination.currentPage }} dari {{ loginLogsPagination.totalPages }} (Total: {{ loginLogsPagination.totalItems }})
          </div>
        </div>
        <table class="min-w-full text-sm">
          <thead>
            <tr class="bg-[#f8f9fa] dark:bg-[#1e1e1e] dark:text-gray-200">
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Username</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Action</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Time</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">IP</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Success</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="log in loginLogs" :key="log.id" class="hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors duration-150" :class="{ 'bg-gray-50 dark:bg-[#1a1a1a]': $index % 2 === 0 }">
              <td class="border dark:border-gray-700 px-3 py-1">{{ log.username }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">{{ log.action }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">{{ new Date(log.login_time).toLocaleString() }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">{{ log.ip_address || '-' }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">{{ log.success ? 'Ya' : 'Tidak' }}</td>
            </tr>
          </tbody>
        </table>
        <div class="flex justify-between items-center mt-4">
          <button
            v-ripple
            @click="prevPage"
            :disabled="!loginLogsPagination.hasPrev"
            class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Sebelumnya
          </button>
          <button
            v-ripple
            @click="nextPage"
            :disabled="!loginLogsPagination.hasNext"
            class="px-4 py-2 rounded-lg bg-gradient-to-r from-[#1a73e8] to-[#0d47a1] hover:from-[#1765cc] hover:to-[#0d47a1] text-white shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Selanjutnya →
          </button>
        </div>
      </div>
    </div>

    <!-- App Settings Section -->
    <div class="p-4 rounded-xl bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 shadow-sm">
      <div class="flex items-center justify-between mb-2">
        <h3 class="font-medium">App Settings (Email & WhatsApp Config)</h3>
      </div>
      <table class="min-w-full text-sm">
        <thead>
          <tr class="bg-[#f8f9fa] dark:bg-[#1e1e1e] dark:text-gray-200">
            <th class="border dark:border-gray-700 px-3 py-1 text-left">Key</th>
            <th class="border dark:border-gray-700 px-3 py-1 text-left">Value</th>
            <th class="border dark:border-gray-700 px-3 py-1 text-left">Description</th>
            <th class="border dark:border-gray-700 px-3 py-1 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in configs" :key="c.key" class="hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors duration-150" :class="{ 'bg-gray-50 dark:bg-[#1a1a1a]': $index % 2 === 0 }">
            <td class="border dark:border-gray-700 px-3 py-1">{{ c.key }}</td>
            <td class="border dark:border-gray-700 px-3 py-1">{{ c.value || '-' }}</td>
            <td class="border dark:border-gray-700 px-3 py-1">{{ c.description }}</td>
            <td class="border dark:border-gray-700 px-3 py-1 text-right space-x-2">
              <button v-ripple class="px-3 py-1 rounded bg-blue-500 text-white hover:bg-blue-600 active:scale-95 transition-all duration-150" @click="editConfig(c)">Edit</button>
              <button v-if="c.key.startsWith('email_') || c.key.startsWith('twilio_')" v-ripple class="px-3 py-1 rounded bg-green-500 text-white hover:bg-green-600 active:scale-95 transition-all duration-150" @click="testConnection(c)">Test</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Config Edit Modal -->
    <Modal v-model="showConfigModal" title="Edit Config">
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1 dark:text-gray-300">{{ editingConfig.description }}</label>
        <input v-model="editingConfig.value" :type="editingConfig.key.includes('pass') ? 'password' : 'text'" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8]" />
      </div>
      <template #footer>
        <div class="flex justify-end space-x-3">
          <button type="button" @click="showConfigModal = false" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">Batal</button>
          <button type="button" v-ripple @click="updateConfig" class="px-4 py-2 rounded-lg bg-gradient-to-r from-[#1a73e8] to-[#0d47a1] hover:from-[#1765cc] hover:to-[#0d47a1] text-white shadow-lg active:scale-95 transition-all duration-200">Simpan</button>
        </div>
      </template>
    </Modal>

    <!-- Add User Modal using reusable component -->
    <Modal v-model="showAddUserModal" :title="editingUser ? 'Edit User' : 'Tambah User'">
      <form @submit.prevent="createUser">
        <div class="mb-4">
          <label class="block text-sm font-medium mb-1 dark:text-gray-300">Username</label>
          <input v-model="username" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] placeholder-gray-400 dark:placeholder-gray-500" placeholder="mis. operator1" />
        </div>
        <div class="mb-4">
          <label class="block text-sm font-medium mb-1 dark:text-gray-300">NIK (opsional)</label>
          <input v-model="nik" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] placeholder-gray-400 dark:placeholder-gray-500" placeholder="mis. 1234567890" />
        </div>
        <div class="mb-4">
          <label class="block text-sm font-medium mb-1 dark:text-gray-300">Role</label>
          <select v-model="role" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8]">
            <option value="operator">Operator</option>
            <option value="teknisi">Teknisi</option>
            <option value="supervisor">Supervisor</option>
            <option value="leader">Leader</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div v-if="role === 'teknisi'" class="mb-4">
          <label class="block text-sm font-medium mb-1 dark:text-gray-300">Area</label>
          <select v-model="area" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8]">
            <option value="UTILITY">UTILITY</option>
            <option value="SPECIAL PROCESS">SPECIAL PROCESS</option>
            <option value="WWTP">WWTP</option>
          </select>
        </div>
        <div v-if="!editingUser" class="mb-4">
          <label class="block text-sm font-medium mb-1 dark:text-gray-300">Password (min 6 karakter)</label>
          <input v-model="password" required type="password" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#121212] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-[#1a73e8] placeholder-gray-400 dark:placeholder-gray-500" placeholder="Masukkan password" />
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end space-x-3">
          <button type="button" @click="showAddUserModal = false" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">Batal</button>
          <button type="button" v-ripple @click="createUser" :disabled="!username.trim()" class="px-4 py-2 rounded-lg bg-gradient-to-r from-[#1a73e8] to-[#0d47a1] hover:from-[#1765cc] hover:to-[#0d47a1] text-white shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
            {{ editingUser ? 'Update' : 'Tambah' }}
          </button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { showToast } from '../lib/toast.js';
import { authFetch } from '../lib/auth.js';

import { API_BASE as API } from '../lib/api.js';
import Modal from '../components/Modal.vue';

const users = ref([]);
const username = ref('');
const nik = ref('');
const role = ref('operator');
const area = ref('UTILITY');
const password = ref('');
const loginLogs = ref([]);
const loginLogsPagination = ref({});
const currentPage = ref(1);
const showAddUserModal = ref(false);
const editingUser = ref(null);

const configs = ref([]);
const showConfigModal = ref(false);
const editingConfig = ref({});

async function loadConfigs() {
  const res = await authFetch(`${API}/api/users/config`);
  if(!res.ok){ showToast('Failed to load configs', { type:'error' }); return; }
  const configObj = await res.json();
  configs.value = [
    { key: 'email_host', value: configObj.email_host || '', description: 'Email SMTP Host' },
    { key: 'email_port', value: configObj.email_port || '', description: 'Email SMTP Port' },
    { key: 'email_user', value: configObj.email_user || '', description: 'Email Username' },
    { key: 'email_pass', value: configObj.email_pass || '', description: 'Email Password (App Password for Gmail)' },
    { key: 'admin_email', value: configObj.admin_email || '', description: 'Admin Email for Alerts' },
    { key: 'twilio_sid', value: configObj.twilio_sid || '', description: 'Twilio Account SID' },
    { key: 'twilio_token', value: configObj.twilio_token || '', description: 'Twilio Auth Token' },
    { key: 'twilio_phone', value: configObj.twilio_phone || '', description: 'Twilio WhatsApp Phone Number' },
    { key: 'admin_phone', value: configObj.admin_phone || '', description: 'Admin WhatsApp Phone Number' },
  ];
}

function editConfig(c) {
  editingConfig.value = { ...c };
  showConfigModal.value = true;
}

async function updateConfig() {
  const res = await authFetch(`${API}/api/users/config/${editingConfig.value.key}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value: editingConfig.value.value })
  });
  if(!res.ok){ showToast('Failed to update config', { type:'error' }); return; }
  showToast('Config updated');
  showConfigModal.value = false;
  loadConfigs();
}

async function testConnection(c) {
  if (c.key.startsWith('email_')) {
    const res = await authFetch(`${API}/api/email/status`);
    if (!res.ok) {
      showToast('Failed to test email connection', { type: 'error' });
      return;
    }
    const status = await res.json();
    if (status.connected) {
      showToast('Email connected successfully!', { type: 'success' });
    } else {
      showToast(`Email connection failed: ${status.message}`, { type: 'error' });
    }
  } else if (c.key.startsWith('twilio_')) {
    showToast('WhatsApp test not implemented yet. Please check Twilio config manually.', { type: 'info' });
  }
}

async function refreshLoginLogs(page = 1){
  const res = await authFetch(`${API}/api/users/login-logs?page=${page}`);
  if(!res.ok){ showToast(await res.text(), { type:'error' }); return; }
  const data = await res.json();
  loginLogs.value = data.logs;
  loginLogsPagination.value = data.pagination;
  currentPage.value = page;
}

function nextPage() {
  if (loginLogsPagination.value.hasNext) {
    refreshLoginLogs(currentPage.value + 1);
  }
}

function prevPage() {
  if (loginLogsPagination.value.hasPrev) {
    refreshLoginLogs(currentPage.value - 1);
  }
}

async function refreshUsers(){
  const res = await authFetch(`${API}/api/users`);
  if(!res.ok){ showToast(await res.text(), { type:'error' }); return; }
  users.value = await res.json();
}

async function removeUser(u){
  if(!confirm(`Hapus user ${u.username}?`)) return;
  const res = await authFetch(`${API}/api/users/${u.id}`, { method:'DELETE' });
  if(!res.ok){ showToast(await res.text(), { type:'error' }); return; }
  showToast('User dihapus');
  refreshUsers();
}

function editUser(u) {
  editingUser.value = u;
  username.value = u.username;
  nik.value = u.nik || '';
  role.value = u.role;
  area.value = u.area || 'UTILITY';
  showAddUserModal.value = true;
}

async function editUserSubmit() {
  if(!username.value.trim()) return showToast('Username wajib', { type:'error' });
  const payload = { username: username.value.trim(), nik: nik.value.trim() || null, role: role.value };
  if (payload.role === 'teknisi') payload.area = area.value;
  const res = await authFetch(`${API}/api/users/${editingUser.value.id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
  if(!res.ok){ showToast(await res.text(), { type:'error' }); return; }
  showToast('User diupdate');
  showAddUserModal.value = false;
  editingUser.value = null;
  resetForm();
  refreshUsers();
}

function resetForm() {
  username.value = '';
  nik.value = '';
  role.value = 'operator';
  area.value = 'UTILITY';
  password.value = '';
}
async function createUser() {
  if (editingUser.value) {
    await editUserSubmit();
    return;
  }
  if(!username.value.trim()) return showToast('Username wajib', { type:'error' });
  if(!password.value.trim() || password.value.length < 6) return showToast('Password wajib minimal 6 karakter', { type:'error' });
  const payload = { username: username.value.trim(), nik: nik.value.trim() || null, role: role.value, password: password.value.trim() };
  if (payload.role === 'teknisi') payload.area = area.value;
  const res = await authFetch(`${API}/api/users`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
  if(!res.ok){ showToast(await res.text(), { type:'error' }); return; }
  showToast('User ditambah');
  showAddUserModal.value = false;
  resetForm();
  refreshUsers();
}

async function changePassword(u){
  const pwd = prompt(`Password baru untuk ${u.username}: (min 6 karakter)`);
  if (!pwd) return;
  if (pwd.length < 6) { showToast('Minimal 6 karakter', { type:'error' }); return; }
  const res = await authFetch(`${API}/api/users/${u.id}/password`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ password: pwd }) });
  if(!res.ok){ showToast(await res.text(), { type:'error' }); return; }
  showToast('Password berhasil diubah!', { timeout: 4000 });
}

onMounted(() => {
  refreshUsers();
  refreshLoginLogs(1);
  loadConfigs();
});
</script>
