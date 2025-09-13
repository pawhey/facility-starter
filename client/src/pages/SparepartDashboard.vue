<template>
  <div class="space-y-8 p-4 animate-fade-in-up">
    <header class="text-center p-6">
      <div class="mx-auto w-32 h-32 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] flex items-center justify-center shadow-lg">
        <span class="text-6xl text-white">📦</span>
      </div>
      <h2 class="mt-4 text-3xl md:text-4xl font-extrabold tracking-wide">SPAREPART DASHBOARD</h2>
      <StatusBadge kind="email" :status="emailStatus.connected ? 'connected' : 'disconnected'" class="ml-4" />
    </header>
    <div class="space-y-6 animate-fade-in-up">
      <!-- Tab Navigation -->
      <div class="flex space-x-1 bg-gray-100 dark:bg-[#1e1e1e] p-1 rounded-lg">
        <button v-for="tab in tabs" :key="tab.id"
                v-ripple
                @click="setTab(tab.id)"
                :class="['flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all',
                         activeTab === tab.id
                           ? 'bg-white dark:bg-[#2a2a2a] text-[#1a73e8] dark:text-[#8ab4f8] shadow-sm'
                           : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200']">
          {{ tab.label }}
        </button>
      </div>



    <!-- Stock Items Monitoring Section -->
    <div v-if="activeTab === 'stock'" class="space-y-4">
      <div class="p-3 rounded-xl bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 shadow-sm">
        <div class="flex justify-between items-center mb-3">
           <h3 class="font-semibold text-lg">📦 Monitoring Stock Sparepart</h3>
           <div class="flex gap-2">
             <button v-ripple type="button" @click="filterStatus = 'all'" :class="['px-3 py-1 rounded text-sm', filterStatus === 'all' ? 'bg-[#1a73e8] text-white' : 'bg-gray-200 dark:bg-[#2a2a2a] text-gray-700 dark:text-gray-300']">
               Semua ({{ items.length }})
             </button>
             <button v-ripple type="button" @click="filterStatus = 'available'" :class="['px-3 py-1 rounded text-sm', filterStatus === 'available' ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-[#2a2a2a] text-gray-700 dark:text-gray-300']">
               Tersedia ({{ availableItems.length }})
             </button>
             <button v-ripple type="button" @click="filterStatus = 'unavailable'" :class="['px-3 py-1 rounded text-sm', filterStatus === 'unavailable' ? 'bg-red-500 text-white' : 'bg-gray-200 dark:bg-[#2a2a2a] text-gray-700 dark:text-gray-300']">
               Habis ({{ unavailableItems.length }})
             </button>
             <button v-ripple type="button" @click="filterStatus = 'low_stock'" :class="['px-3 py-1 rounded text-sm', filterStatus === 'low_stock' ? 'bg-yellow-500 text-white' : 'bg-gray-200 dark:bg-[#2a2a2a] text-gray-700 dark:text-gray-300']">
               Stock Rendah ({{ lowStockItems.length }})
             </button>
           </div>
         </div>

         <!-- Advanced Filters -->
         <div class="mb-4 p-3 bg-gray-50 dark:bg-[#2a2a2a] rounded-lg">
           <div class="flex justify-between items-center mb-3">
             <h4 class="font-medium text-sm">Filter & Sort</h4>
             <button v-ripple @click="resetFilters" class="px-3 py-1 text-sm bg-gray-200 dark:bg-[#3a3a3a] hover:bg-gray-300 dark:hover:bg-[#4a4a4a] rounded">Reset</button>
           </div>
           <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
             <div>
               <label class="block text-sm mb-1 dark:text-gray-300">Cari Nama/Part Number</label>
               <input type="text" v-model="searchQuery" @input="debouncedLoadItems" placeholder="Cari..." class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
             </div>
             <div>
               <label class="block text-sm mb-1 dark:text-gray-300">Unit</label>
               <select v-model="unitFilter" @change="loadItems" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm">
                 <option value="">Semua Unit</option>
                 <option value="pcs">pcs</option>
                 <option value="kg">kg</option>
                 <option value="liter">liter</option>
                 <option value="meter">meter</option>
               </select>
             </div>
             <div>
               <label class="block text-sm mb-1 dark:text-gray-300">Status Stock</label>
               <div class="flex gap-2">
                 <label class="flex items-center">
                   <input type="checkbox" :checked="lowStockFilter === true" @change="lowStockFilter = $event.target.checked ? true : null; loadItems()" class="mr-1"/>
                   <span class="text-xs">Low Stock</span>
                 </label>
                 <label class="flex items-center">
                   <input type="checkbox" :checked="alertLowFilter === true" @change="alertLowFilter = $event.target.checked ? true : null; loadItems()" class="mr-1"/>
                   <span class="text-xs">Alert Low</span>
                 </label>
               </div>
             </div>
             <div>
               <label class="block text-sm mb-1 dark:text-gray-300">Urutkan</label>
               <div class="flex gap-2">
                 <select v-model="sortBy" @change="loadItems" class="flex-1 border border-gray-300 dark:border-gray-700 rounded px-2 py-1 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 text-sm">
                   <option value="part_name">Nama</option>
                   <option value="part_number">Part Number</option>
                   <option value="current_stock">Stock</option>
                   <option value="min_stock">Min Stock</option>
                   <option value="alert_level">Alert Level</option>
                 </select>
                 <button v-ripple @click="toggleSortOrder" class="px-2 py-1 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-[#1e1e1e] dark:text-gray-100">
                   {{ sortOrder === 'ASC' ? '↑' : '↓' }}
                 </button>
               </div>
             </div>
           </div>
         </div>

        <!-- Stock Summary Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div class="bg-green-500 p-3 rounded-lg border border-green-500">
            <div class="text-white text-sm font-medium">Tersedia</div>
            <div class="text-2xl font-bold text-white">{{ availableItems.length }}</div>
          </div>
          <div class="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
            <div class="text-red-600 dark:text-red-400 text-sm font-medium">Habis</div>
            <div class="text-2xl font-bold text-red-700 dark:text-red-300">{{ unavailableItems.length }}</div>
          </div>
          <div class="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <div class="text-yellow-600 dark:text-yellow-400 text-sm font-medium">Stock Rendah</div>
            <div class="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{{ lowStockItems.length }}</div>
          </div>
          <div class="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
            <div class="text-blue-600 dark:text-blue-400 text-sm font-medium">Total Items</div>
            <div class="text-2xl font-bold text-blue-700 dark:text-blue-300">{{ items.length }}</div>
          </div>
        </div>

        <!-- Items List -->
        <div class="rounded-xl bg-gray-50 dark:bg-[#151515] border border-gray-200 dark:border-gray-700 overflow-auto max-h-[500px]">
          <table class="min-w-full text-sm">
            <thead>
              <tr class="bg-[#f8f9fa] dark:bg-[#202124] dark:text-gray-200">
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Part Name</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Part Number</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Unit</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Lokasi</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-right">Current Stock</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-right">Min Stock</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-center">Status</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in filteredItems" :key="item.id"
                  class="text-gray-800 dark:text-gray-100 odd:bg-white even:bg-gray-50 dark:odd:bg-[#1b1b1b] dark:even:bg-[#151515] hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors">
                <td class="border dark:border-gray-700 px-3 py-2 font-medium">{{ item.part_name }}</td>
                <td class="border dark:border-gray-700 px-3 py-2">{{ item.part_number || '-' }}</td>
                <td class="border dark:border-gray-700 px-3 py-2">{{ item.unit || '-' }}</td>
                <td class="border dark:border-gray-700 px-3 py-2">{{ item.storage_location || '-' }}</td>
                <td class="border dark:border-gray-700 px-3 py-2 text-right font-bold">{{ item.current_stock }}</td>
                <td class="border dark:border-gray-700 px-3 py-2 text-right">{{ item.min_stock || 0 }}</td>
                <td class="border dark:border-gray-700 px-3 py-2 text-center">
                  <div class="flex flex-col items-center space-y-1">
                    <!-- Availability Status -->
                    <span v-if="item.current_stock === 0" class="px-2 py-1 rounded bg-red-100 text-red-800 text-xs font-bold">
                      ❌ HABIS
                    </span>
                    <span v-else-if="item.current_stock > 0" class="px-2 py-1 rounded bg-green-500 text-white text-xs font-bold">
                      ✅ TERSEDIA
                    </span>

                    <!-- Stock Level Status -->
                    <div v-if="item.current_stock > 0" class="flex flex-col items-center space-y-1">
                      <span v-if="getStockStatus(item).level === 'critical'" class="px-2 py-1 rounded bg-red-600 text-white text-xs">
                        🚨 CRITICAL
                      </span>
                      <span v-else-if="getStockStatus(item).level === 'low'" class="px-2 py-1 rounded bg-red-100 text-red-800 text-xs">
                        ❌ LOW STOCK
                      </span>
                      <span v-else-if="getStockStatus(item).level === 'near_low'" class="px-2 py-1 rounded bg-yellow-100 text-yellow-800 text-xs">
                        ⚠️ NEAR LOW
                      </span>
                      <span v-else class="px-2 py-1 rounded bg-green-500 text-white text-xs">
                        ✅ NORMAL
                      </span>
                    </div>
                  </div>
                </td>
                <td class="border dark:border-gray-700 px-3 py-2 text-center">
                  <div class="flex justify-center space-x-1">
                    <button v-ripple class="px-2 py-1 rounded bg-green-500 text-white hover:bg-green-600 text-xs" @click="addStock(item)">
                      ➕ Input
                    </button>
                    <button v-ripple v-if="item.current_stock > 0" class="px-2 py-1 rounded bg-red-500 text-white hover:bg-red-600 text-xs" @click="takeStock(item)">
                      ➖ Ambil
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Transaction History Section -->
    <div v-if="activeTab === 'history'" class="space-y-4">
      <div class="p-3 rounded-xl bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 shadow-sm">
        <div class="flex justify-between items-center mb-3">
          <h3 class="font-semibold text-lg">📋 Riwayat Transaksi Sparepart</h3>
          <div class="flex gap-2">
            <button v-ripple class="px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#262626] active:scale-95" @click="refreshHistory">Refresh</button>
            <button v-ripple class="px-3 py-2 rounded bg-[#34a853] hover:bg-[#2d8b46] text-white active:scale-95" @click="exportHistory">Export Excel</button>
          </div>
        </div>

        <!-- History Filters -->
        <div class="grid md:grid-cols-4 gap-3 mb-4">
          <div>
            <label class="block text-sm mb-1 dark:text-gray-300">From</label>
            <input type="date" v-model="historyRange.from" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
          </div>
          <div>
            <label class="block text-sm mb-1 dark:text-gray-300">To</label>
            <input type="date" v-model="historyRange.to" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
          </div>
          <div>
            <label class="block text-sm mb-1 dark:text-gray-300">Tipe</label>
            <select v-model="historyRange.type" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm">
              <option value="all">Semua</option>
              <option value="in">Input (Masuk)</option>
              <option value="out">Output (Keluar)</option>
            </select>
          </div>
          <div class="flex items-end">
            <button v-ripple class="px-3 py-2 rounded bg-[#1a73e8] hover:bg-[#1765cc] text-white active:scale-95" @click="loadHistory">Filter</button>
          </div>
        </div>

        <!-- History Table -->
        <div class="rounded-xl bg-gray-50 dark:bg-[#151515] border border-gray-200 dark:border-gray-700 overflow-auto max-h-[600px]">
          <table class="min-w-full text-sm">
            <thead>
              <tr class="bg-[#f8f9fa] dark:bg-[#202124] dark:text-gray-200">
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Tanggal/Waktu</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Date</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Tipe</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Part Name</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Part Number</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-right">Qty</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Unit</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">PIC</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Mesin/Area</th>
                <th class="border dark:border-gray-700 px-3 py-2 text-left">Catatan</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in historyRecords" :key="record.id" class="text-gray-800 dark:text-gray-100 odd:bg-white even:bg-gray-50 dark:odd:bg-[#1b1b1b] dark:even:bg-[#151515] hover:bg-gray-100 dark:hover:bg-[#2a2a2a]">
                <td class="border dark:border-gray-700 px-3 py-2 whitespace-nowrap">{{ new Date(record.created_at).toLocaleString() }}</td>
                <td class="border dark:border-gray-700 px-3 py-2">{{ record.date }}</td>
                <td class="border dark:border-gray-700 px-3 py-2">
                  <StatusBadge kind="spare" :status="record.kind" />
                </td>
                <td class="border dark:border-gray-700 px-3 py-2">{{ record.part_name }}</td>
                <td class="border dark:border-gray-700 px-3 py-2">{{ record.part_number || '-' }}</td>
                <td class="border dark:border-gray-700 px-3 py-2 text-right font-medium">{{ record.qty }}</td>
                <td class="border dark:border-gray-700 px-3 py-2">{{ record.unit || '-' }}</td>
                <td class="border dark:border-gray-700 px-3 py-2">{{ record.used_by || '-' }}</td>
                <td class="border dark:border-gray-700 px-3 py-2">{{ record.machine || '-' }}</td>
                <td class="border dark:border-gray-700 px-3 py-2">{{ record.note || '-' }}</td>
              </tr>
              <tr v-if="historyRecords.length === 0" class="text-gray-500 dark:text-gray-400">
                <td colspan="10" class="border dark:border-gray-700 px-3 py-8 text-center">
                  Tidak ada data transaksi untuk filter yang dipilih
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="activeTab === 'database' && isAdmin" class="space-y-4">
      <!-- Items Management Section for Admin -->
      <div class="p-3 rounded-xl bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 shadow-sm">
        <div class="flex justify-between items-center mb-3">
          <h3 class="font-semibold text-lg">Database Sparepart Items</h3>
          <div class="flex gap-2">
            <button v-ripple class="px-3 py-2 rounded bg-[#25D366] hover:bg-[#1ebc59] text-white active:scale-95" @click="sendDatabaseWA">
              📱 Kirim WA
            </button>
            <button v-ripple class="px-3 py-2 rounded bg-[#34a853] hover:bg-[#2d8b46] text-white active:scale-95" @click="exportDatabase">
              📊 Export Excel
            </button>
            <button v-ripple type="button" @click="showItemsForm = !showItemsForm" class="px-4 py-2 rounded bg-[#1a73e8] hover:bg-[#1765cc] text-white active:scale-95">
              {{ showItemsForm ? 'Tutup' : 'Tambah Item' }}
            </button>
          </div>
        </div>

        <!-- Advanced Filters for Database Tab -->
        <div class="mb-4 p-3 bg-gray-50 dark:bg-[#2a2a2a] rounded-lg">
          <div class="flex justify-between items-center mb-3">
            <h4 class="font-medium text-sm">Filter & Sort Database</h4>
            <button v-ripple @click="resetFilters" class="px-3 py-1 text-sm bg-gray-200 dark:bg-[#3a3a3a] hover:bg-gray-300 dark:hover:bg-[#4a4a4a] rounded">Reset</button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label class="block text-sm mb-1 dark:text-gray-300">Cari Nama/Part Number</label>
              <input type="text" v-model="searchQuery" @input="debouncedLoadItems" placeholder="Cari..." class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
            </div>
            <div>
              <label class="block text-sm mb-1 dark:text-gray-300">Unit</label>
              <select v-model="unitFilter" @change="loadItems" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm">
                <option value="">Semua Unit</option>
                <option value="pcs">pcs</option>
                <option value="kg">kg</option>
                <option value="liter">liter</option>
                <option value="meter">meter</option>
              </select>
            </div>
            <div>
              <label class="block text-sm mb-1 dark:text-gray-300">Status Stock</label>
              <div class="flex gap-2">
                <label class="flex items-center">
                  <input type="checkbox" :checked="lowStockFilter === true" @change="lowStockFilter = $event.target.checked ? true : null; loadItems()" class="mr-1"/>
                  <span class="text-xs">Low Stock</span>
                </label>
                <label class="flex items-center">
                  <input type="checkbox" :checked="alertLowFilter === true" @change="alertLowFilter = $event.target.checked ? true : null; loadItems()" class="mr-1"/>
                  <span class="text-xs">Alert Low</span>
                </label>
              </div>
            </div>
            <div>
              <label class="block text-sm mb-1 dark:text-gray-300">Urutkan</label>
              <div class="flex gap-2">
                <select v-model="sortBy" @change="loadItems" class="flex-1 border border-gray-300 dark:border-gray-700 rounded px-2 py-1 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 text-sm">
                  <option value="part_name">Nama</option>
                  <option value="part_number">Part Number</option>
                  <option value="storage_location">Lokasi</option>
                  <option value="current_stock">Stock</option>
                  <option value="min_stock">Min Stock</option>
                  <option value="alert_level">Alert Level</option>
                </select>
                <button v-ripple @click="toggleSortOrder" class="px-2 py-1 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-[#1e1e1e] dark:text-gray-100">
                  {{ sortOrder === 'ASC' ? '↑' : '↓' }}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div v-if="showItemsForm" class="p-4 border rounded-lg bg-gray-50 dark:bg-[#2a2a2a]">
          <h4 class="font-semibold mb-3">{{ editedItemId ? 'Edit' : 'Tambah' }} Item Sparepart</h4>
          <form @submit.prevent="submitItem">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label class="block text-sm mb-1 dark:text-gray-300">Nama Part</label>
                <input type="text" v-model="itemForm.part_name" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
              </div>
              <div>
                <label class="block text-sm mb-1 dark:text-gray-300">Nomor Part</label>
                <input type="text" v-model="itemForm.part_number" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
              </div>
              <div>
                <label class="block text-sm mb-1 dark:text-gray-300">Unit</label>
                <input type="text" v-model="itemForm.unit" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
              </div>
              <div>
                <label class="block text-sm mb-1 dark:text-gray-300">Min Stock</label>
                <input type="number" v-model.number="itemForm.min_stock" min="0" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
              </div>
              <div>
                <label class="block text-sm mb-1 dark:text-gray-300">Alert Level</label>
                <input type="number" v-model.number="itemForm.alert_level" min="0" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
              </div>
              <div>
                <label class="block text-sm mb-1 dark:text-gray-300">Lokasi Penyimpanan</label>
                <input type="text" v-model="itemForm.storage_location" placeholder="Contoh: Rak A-01, Gudang Utama" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
              </div>
            </div>
            <div class="mt-4 flex justify-end gap-2">
              <button v-ripple type="button" v-if="editedItemId" @click="cancelEditItem" class="px-4 py-2 rounded-xl bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#262626] active:scale-95">Batal</button>
              <button v-ripple type="submit" class="px-4 py-2 rounded-xl bg-[#1a73e8] hover:bg-[#1765cc] text-white active:scale-95">{{ editedItemId ? 'Update' : 'Simpan' }}</button>
            </div>
          </form>
        </div>
      </div>

      <div class="rounded-xl bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 shadow-sm overflow-auto max-h-[400px]">
        <table class="min-w-full text-sm">
          <thead>
            <tr class="bg-[#f8f9fa] dark:bg-[#202124] dark:text-gray-200">
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Part Name</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Part Number</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Unit</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Lokasi</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-right">Current Stock</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-right">Min Stock</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-right">Alert Level</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Status</th>
              <th class="border dark:border-gray-700 px-3 py-1 text-left">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in items" :key="item.id" class="text-gray-800 dark:text-gray-100 odd:bg-white even:bg-gray-50 dark:odd:bg-[#1b1b1b] dark:even:bg-[#151515] hover:bg-gray-100 dark:hover:bg-[#2a2a2a]">
              <td class="border dark:border-gray-700 px-3 py-1">{{ item.part_name }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">{{ item.part_number || '-' }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">{{ item.unit || '-' }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">{{ item.storage_location || '-' }}</td>
              <td class="border dark:border-gray-700 px-3 py-1 text-right">{{ item.current_stock }}</td>
              <td class="border dark:border-gray-700 px-3 py-1 text-right">{{ item.min_stock }}</td>
              <td class="border dark:border-gray-700 px-3 py-1 text-right">{{ item.alert_level || 0 }}</td>
              <td class="border dark:border-gray-700 px-3 py-1">
                <div class="flex flex-col space-y-1">
                  <!-- Status Badge -->
                  <span v-if="getStockStatus(item).level === 'critical'" class="px-2 py-1 rounded bg-red-600 text-white text-xs font-bold">
                    🚨 CRITICAL
                  </span>
                  <span v-else-if="getStockStatus(item).level === 'low'" class="px-2 py-1 rounded bg-red-100 text-red-800 text-xs font-semibold">
                    ❌ LOW STOCK
                  </span>
                  <span v-else-if="getStockStatus(item).level === 'near_low'" class="px-2 py-1 rounded bg-yellow-100 text-yellow-800 text-xs font-semibold">
                    ⚠️ NEAR LOW
                  </span>
                  <span v-else class="px-2 py-1 rounded bg-green-500 text-white text-xs">
                    ✅ NORMAL
                  </span>

                  <!-- Stock Health Bar -->
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div :class="getStockHealthColor(item)" class="h-2 rounded-full transition-all duration-300"
                         :style="{ width: getStockHealthPercentage(item) + '%' }">
                    </div>
                  </div>

                  <!-- Health Percentage -->
                  <span class="text-xs text-gray-500">{{ getStockHealthPercentage(item) }}% healthy</span>
                </div>
              </td>
              <td class="border dark:border-gray-700 px-3 py-1 whitespace-nowrap">
                <button v-ripple class="px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-[#1a73e8] dark:text-[#8ab4f8] hover:bg-gray-50 dark:hover:bg-[#262626] active:scale-95" @click="editItem(item)">Edit</button>
                <button v-ripple class="ml-2 px-3 py-1 rounded bg-white dark:bg-[#2a2a2a] border dark:border-gray-700 text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-[#262626] active:scale-95" @click="deleteItem(item.id)">Hapus</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Stock Input Form -->
    <div v-if="showStockForm" class="mt-4 p-4 border rounded-lg bg-blue-50 dark:bg-blue-900/20">
      <h4 class="font-semibold mb-3">Input Stock Barang Masuk</h4>
      <div v-if="selectedStockItem" class="mb-3 p-3 bg-white dark:bg-gray-800 rounded border">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div><strong>Part Name:</strong> {{ selectedStockItem.part_name }}</div>
          <div><strong>Part Number:</strong> {{ selectedStockItem.part_number || '-' }}</div>
          <div><strong>Unit:</strong> {{ selectedStockItem.unit || '-' }}</div>
          <div><strong>Current Stock:</strong> {{ selectedStockItem.current_stock }}</div>
        </div>
      </div>
      <form @submit.prevent="submitStockInput" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm mb-1 dark:text-gray-300">Tanggal</label>
          <input type="date" v-model="stockInputForm.date" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
        </div>
        <div>
          <label class="block text-sm mb-1 dark:text-gray-300">Qty Masuk</label>
          <input type="number" v-model.number="stockInputForm.qty" min="1" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
        </div>
        <div>
          <label class="block text-sm mb-1 dark:text-gray-300">PIC</label>
          <input type="text" v-model="stockInputForm.used_by" placeholder="Person in Charge" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
        </div>
        <div class="md:col-span-3">
          <label class="block text-sm mb-1 dark:text-gray-300">Catatan</label>
          <textarea v-model="stockInputForm.note" placeholder="Catatan tambahan" rows="2" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"></textarea>
        </div>
        <div class="md:col-span-3 flex justify-end gap-2">
          <button v-ripple type="button" @click="cancelStockInput" class="px-4 py-2 rounded-xl bg-gray-500 hover:bg-gray-600 text-white active:scale-95">Batal</button>
          <button v-ripple type="submit" class="px-4 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white active:scale-95">Tambah Stock</button>
        </div>
      </form>
    </div>

    <!-- Take Stock Form -->
    <div v-if="showTakeStockForm" class="mt-4 p-4 border rounded-lg bg-red-50 dark:bg-red-900/20">
      <h4 class="font-semibold mb-3">Ambil Barang dari Stock</h4>
      <div v-if="selectedTakeStockItem" class="mb-3 p-3 bg-white dark:bg-gray-800 rounded border">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div><strong>Part Name:</strong> {{ selectedTakeStockItem.part_name }}</div>
          <div><strong>Part Number:</strong> {{ selectedTakeStockItem.part_number || '-' }}</div>
          <div><strong>Unit:</strong> {{ selectedTakeStockItem.unit || '-' }}</div>
          <div><strong>Current Stock:</strong> {{ selectedTakeStockItem.current_stock }}</div>
        </div>
      </div>
      <form @submit.prevent="submitTakeStock" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm mb-1 dark:text-gray-300">Tanggal</label>
          <input type="date" v-model="takeStockForm.date" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
        </div>
        <div>
          <label class="block text-sm mb-1 dark:text-gray-300">Qty Ambil</label>
          <input type="number" v-model.number="takeStockForm.qty" :max="selectedTakeStockItem?.current_stock || 1" min="1" required class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
          <div class="mt-1 text-xs text-gray-600 dark:text-gray-400">
            Max: {{ selectedTakeStockItem?.current_stock || 0 }}
          </div>
        </div>
        <div>
          <label class="block text-sm mb-1 dark:text-gray-300">Mesin/Area</label>
          <input type="text" v-model="takeStockForm.machine" placeholder="Mesin atau Area" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
        </div>
        <div>
          <label class="block text-sm mb-1 dark:text-gray-300">PIC</label>
          <input type="text" v-model="takeStockForm.used_by" placeholder="Person in Charge" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"/>
        </div>
        <div class="md:col-span-3">
          <label class="block text-sm mb-1 dark:text-gray-300">Catatan</label>
          <textarea v-model="takeStockForm.note" placeholder="Catatan penggunaan" rows="2" class="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-sm"></textarea>
        </div>
        <div class="md:col-span-3 flex justify-end gap-2">
          <button v-ripple type="button" @click="cancelTakeStock" class="px-4 py-2 rounded-xl bg-gray-500 hover:bg-gray-600 text-white active:scale-95">Batal</button>
          <button v-ripple type="submit" class="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white active:scale-95">Ambil Barang</button>
        </div>
      </form>
    </div>
  </div>
</div>
</template>

<script setup>
import { reactive, ref, onMounted, computed, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { authFetch, currentUser } from '../lib/auth.js';
import { API_BASE as API } from '../lib/api.js';
import { showToast } from '../lib/toast.js';
import StatusBadge from '../components/StatusBadge.vue';

const router = useRouter();

const emailStatus = ref({ connected: false, message: '' });

const showForm = ref(false);

function selectKind(kind) {
  form.kind = kind;
  if (kind === 'out' && availableItems.value.length === 0) {
    showToast('Tidak ada barang tersedia di stock. Silakan tambah stock terlebih dahulu.', { type: 'warn' });
    showForm.value = true;
    form.date = new Date().toISOString().slice(0,10);
    form.qty = 1;
    form.used_by = currentUser.value?.username || currentUser.value?.email || '';
    activeTab.value = 'transaksi';
    return;
  }
  if (kind === 'in') {
    selectedItem.value = null;
    form.part_name = '';
    form.part_number = '';
    form.unit = '';
    currentStock.value = 0;
  }
  form.date = new Date().toISOString().slice(0,10);
  form.qty = 1;
  form.used_by = currentUser.value?.username || currentUser.value?.email || '';
  showForm.value = true;
  activeTab.value = 'transaksi';
  nextTick(() => {
    if (kind === 'out') {
      fetchStock();
    }
  });
}

const activeTab = ref('stock');

const tabs = [
  { id: 'stock', label: 'Stock Items' },
  { id: 'history', label: 'Riwayat Transaksi' },
  { id: 'database', label: 'Database' }
];

function setTab(tab) {
  activeTab.value = tab;
  if (tab === 'database' || tab === 'stock') {
    loadItems();
  }
  if (tab === 'history') {
    loadHistory();
  }
}

const spRange = reactive({ from: '', to: '', type: 'all' });
const spRecords = ref([]);
const editedId = ref(null);

const form = reactive({
  date: '',
  kind: 'out',
  machine: '',
  part_name: '',
  part_number: '',
  qty: 1,
  unit: '',
  min_stock: 0,
  alert_level: 0,
  used_by: '',
  note: ''
});

const currentStock = ref(0);

const isAdmin = computed(() => currentUser.value?.role === 'admin');

const showItemsForm = ref(false);
const showStockForm = ref(false);
const showTakeStockForm = ref(false);
const selectedStockItem = ref(null);
const selectedTakeStockItem = ref(null);

const items = ref([]);
const selectedItem = ref(null);
const editedItemId = ref(null);
const filterStatus = ref('all');

// New filter variables for server-side filtering
const searchQuery = ref('');
const unitFilter = ref('');
const lowStockFilter = ref(null); // true, false, or null
const alertLowFilter = ref(null); // true, false, or null
const sortBy = ref('part_name');
const sortOrder = ref('ASC');

const availableItems = computed(() => items.value.filter(item => item.current_stock > 0));

const unavailableItems = computed(() => items.value.filter(item => item.current_stock === 0));

const lowStockItems = computed(() => items.value.filter(item => {
  if (item.current_stock === 0) return false;
  const status = getStockStatus(item);
  return status.level === 'critical' || status.level === 'low';
}));

const filteredItems = computed(() => {
  if (filterStatus.value === 'all') return items.value;
  if (filterStatus.value === 'available') return availableItems.value;
  if (filterStatus.value === 'unavailable') return unavailableItems.value;
  if (filterStatus.value === 'low_stock') return lowStockItems.value;
  return items.value;
});

const itemForm = reactive({
  part_name: '',
  part_number: '',
  unit: '',
  min_stock: 0,
  alert_level: 0,
  storage_location: ''
});

const stockInputForm = reactive({
  date: '',
  qty: 1,
  used_by: '',
  note: ''
});

const takeStockForm = reactive({
  date: '',
  qty: 1,
  machine: '',
  used_by: '',
  note: ''
});

const historyRange = reactive({ from: '', to: '', type: 'all' });
const historyRecords = ref([]);

function resetForm() {
  editedId.value = null;
  selectedItem.value = null;
  form.date = '';
  form.kind = 'out';
  form.machine = '';
  form.part_name = '';
  form.part_number = '';
  form.qty = 1;
  form.unit = '';
  form.min_stock = 0;
  form.alert_level = 0;
  form.used_by = currentUser.value?.username || currentUser.value?.email || '';
  form.note = '';
}

async function fetchStock() {
  if (form.kind !== 'out' || !form.part_name) {
    currentStock.value = 0;
    return;
  }
  try {
    const params = new URLSearchParams({ part_name: form.part_name });
    if (form.part_number) params.set('part_number', form.part_number);
    const res = await authFetch(`${API}/api/sparepart-items/stock?${params.toString()}`);
    if (!res.ok) throw new Error(await res.text());
    const json = await res.json();
    currentStock.value = json.current_stock || 0;
  } catch (e) {
    console.error('Failed to fetch stock:', e);
    currentStock.value = 0;
    showToast('Gagal mengambil stock', { type: 'error' });
  }
}

function onItemSelect() {
  if (form.kind === 'in') {
    selectedItem.value = null;
    return;
  }
  if (!selectedItem.value) {
    form.part_name = '';
    form.part_number = '';
    form.unit = '';
    currentStock.value = 0;
    return;
  }
  form.part_name = selectedItem.value.part_name;
  form.part_number = selectedItem.value.part_number || '';
  form.unit = selectedItem.value.unit || '';
  fetchStock();
}

async function loadItems() {
  try {
    const params = new URLSearchParams();

    if (searchQuery.value) params.set('search', searchQuery.value);
    if (unitFilter.value) params.set('unit', unitFilter.value);
    if (lowStockFilter.value !== null) params.set('lowStock', lowStockFilter.value.toString());
    if (alertLowFilter.value !== null) params.set('alertLow', alertLowFilter.value.toString());
    if (sortBy.value !== 'part_name') params.set('sortBy', sortBy.value);
    if (sortOrder.value !== 'ASC') params.set('sortOrder', sortOrder.value);

    const queryString = params.toString();
    const url = queryString ? `${API}/api/sparepart-items?${queryString}` : `${API}/api/sparepart-items`;

    const res = await authFetch(url);
    if (!res.ok) throw new Error(await res.text());
    items.value = await res.json();
  } catch (e) {
    console.error('Failed to load items:', e);
    items.value = [];
    showToast('Gagal memuat data items', { type: 'error' });
  }
}

function resetItemForm() {
  editedItemId.value = null;
  itemForm.part_name = '';
  itemForm.part_number = '';
  itemForm.unit = '';
  itemForm.min_stock = 0;
  itemForm.alert_level = 0;
  itemForm.storage_location = '';
}

// Debounced load items for search input
let debounceTimer = null;
function debouncedLoadItems() {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    loadItems();
  }, 300);
}

// Toggle sort order
function toggleSortOrder() {
  sortOrder.value = sortOrder.value === 'ASC' ? 'DESC' : 'ASC';
  loadItems();
}

// Reset all filters
function resetFilters() {
  searchQuery.value = '';
  unitFilter.value = '';
  lowStockFilter.value = null;
  alertLowFilter.value = null;
  sortBy.value = 'part_name';
  sortOrder.value = 'ASC';
  loadItems();
}

async function submitItem() {
  if (!itemForm.part_name) {
    showToast('Nama part wajib diisi', { type: 'warn' });
    return;
  }
  try {
    let url = `${API}/api/sparepart-items`;
    let method = 'POST';
    if (editedItemId.value) {
      url += `/${editedItemId.value}`;
      method = 'PUT';
    }
    const body = { ...itemForm };
    const res = await authFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(await res.text());
    showToast(`Item berhasil ${editedItemId.value ? 'diupdate' : 'disimpan'}`, { type: 'success' });
    resetItemForm();
    await loadItems();
  } catch (e) {
    showToast(`Gagal ${editedItemId.value ? 'mengupdate' : 'menyimpan'} item: ${e.message}`, { type: 'error' });
  }
}

function editItem(item) {
  editedItemId.value = item.id;
  itemForm.part_name = item.part_name;
  itemForm.part_number = item.part_number || '';
  itemForm.unit = item.unit || '';
  itemForm.min_stock = item.min_stock;
  itemForm.alert_level = item.alert_level || 0;
  itemForm.storage_location = item.storage_location || '';
}

function cancelEditItem() {
  resetItemForm();
}

async function deleteItem(id) {
  if (!confirm('Apakah Anda yakin ingin menghapus item ini?')) return;
  try {
    const res = await authFetch(`${API}/api/sparepart-items/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(await res.text());
    showToast('Item berhasil dihapus', { type: 'success' });
    await loadItems();
  } catch (e) {
    showToast('Gagal menghapus item: ' + e.message, { type: 'error' });
  }
}

function addStock(item) {
  selectedStockItem.value = item;
  stockInputForm.date = new Date().toISOString().slice(0, 10);
  stockInputForm.qty = 1;
  stockInputForm.used_by = currentUser.value?.username || currentUser.value?.email || '';
  stockInputForm.note = '';
  showStockForm.value = true;
}

function cancelStockInput() {
  showStockForm.value = false;
  selectedStockItem.value = null;
  stockInputForm.date = '';
  stockInputForm.qty = 1;
  stockInputForm.used_by = '';
  stockInputForm.note = '';
}

async function submitStockInput() {
  if (!stockInputForm.qty || stockInputForm.qty < 1) {
    showToast('Qty harus lebih dari 0', { type: 'warn' });
    return;
  }
  if (!stockInputForm.date) {
    showToast('Tanggal wajib diisi', { type: 'warn' });
    return;
  }

  try {
    const body = {
      date: stockInputForm.date,
      kind: 'in',
      machine: '',
      part_name: selectedStockItem.value.part_name,
      part_number: selectedStockItem.value.part_number || '',
      qty: stockInputForm.qty,
      unit: selectedStockItem.value.unit || '',
      used_by: stockInputForm.used_by || currentUser.value?.username || currentUser.value?.email || '',
      note: stockInputForm.note || '',
      min_stock: selectedStockItem.value.min_stock || 0,
      alert_level: selectedStockItem.value.alert_level || 0
    };

    const res = await authFetch(`${API}/api/spareparts/in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!res.ok) throw new Error(await res.text());

    showToast(`Stock berhasil ditambahkan: ${stockInputForm.qty} ${selectedStockItem.value.unit || ''}`, { type: 'success' });
    cancelStockInput();
    await loadItems();
  } catch (e) {
    showToast('Gagal menambah stock: ' + (e.message || e), { type: 'error' });
  }
}

function takeStock(item) {
  if (item.current_stock <= 0) {
    showToast('Tidak ada stock tersedia untuk item ini', { type: 'warn' });
    return;
  }
  selectedTakeStockItem.value = item;
  takeStockForm.date = new Date().toISOString().slice(0, 10);
  takeStockForm.qty = 1;
  takeStockForm.machine = '';
  takeStockForm.used_by = currentUser.value?.username || currentUser.value?.email || '';
  takeStockForm.note = '';
  showTakeStockForm.value = true;
}

function cancelTakeStock() {
  showTakeStockForm.value = false;
  selectedTakeStockItem.value = null;
  takeStockForm.date = '';
  takeStockForm.qty = 1;
  takeStockForm.machine = '';
  takeStockForm.used_by = '';
  takeStockForm.note = '';
}

async function submitTakeStock() {
  if (!takeStockForm.qty || takeStockForm.qty < 1) {
    showToast('Qty harus lebih dari 0', { type: 'warn' });
    return;
  }
  if (!takeStockForm.date) {
    showToast('Tanggal wajib diisi', { type: 'warn' });
    return;
  }
  if (takeStockForm.qty > selectedTakeStockItem.value.current_stock) {
    showToast('Qty melebihi stock tersedia', { type: 'warn' });
    return;
  }

  try {
    const body = {
      date: takeStockForm.date,
      kind: 'out',
      machine: takeStockForm.machine || '',
      part_name: selectedTakeStockItem.value.part_name,
      part_number: selectedTakeStockItem.value.part_number || '',
      qty: takeStockForm.qty,
      unit: selectedTakeStockItem.value.unit || '',
      used_by: takeStockForm.used_by || currentUser.value?.username || currentUser.value?.email || '',
      note: takeStockForm.note || ''
    };

    const res = await authFetch(`${API}/api/spareparts/out`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!res.ok) throw new Error(await res.text());

    showToast(`Barang berhasil diambil: ${takeStockForm.qty} ${selectedTakeStockItem.value.unit || ''}`, { type: 'success' });
    cancelTakeStock();
    await loadItems();
  } catch (e) {
    showToast('Gagal mengambil barang: ' + (e.message || e), { type: 'error' });
  }
}

async function loadHistory() {
  try {
    const q = new URLSearchParams({
      from: historyRange.from || new Date().toISOString().slice(0, 10),
      to: historyRange.to || new Date().toISOString().slice(0, 10)
    });
    if (historyRange.type !== 'all') q.set('type', historyRange.type);

    const res = await authFetch(`${API}/api/spareparts?${q.toString()}`);
    if (!res.ok) throw new Error(await res.text());
    const json = await res.json();
    historyRecords.value = json.data || json || [];
  } catch (e) {
    console.error('Failed to load history:', e);
    historyRecords.value = [];
    showToast('Gagal memuat riwayat transaksi', { type: 'error' });
  }
}

async function refreshHistory() {
  await loadHistory();
}

async function exportHistory() {
  try {
    const params = new URLSearchParams({
      from: historyRange.from || new Date().toISOString().slice(0, 10),
      to: historyRange.to || new Date().toISOString().slice(0, 10)
    });
    if (historyRange.type !== 'all') params.set('type', historyRange.type);

    const res = await authFetch(`${API}/api/spareparts/export.xlsx?${params.toString()}`);
    if (!res.ok) throw new Error(await res.text());
    const blob = await res.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `riwayat_sparepart_${historyRange.from || 'all'}_${historyRange.to || 'all'}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('Ekspor berhasil', { type: 'success' });
  } catch (e) {
    showToast('Gagal export: ' + (e.message || e), { type: 'error' });
  }
}

function sendDatabaseWA() {
  const text = makeDatabaseText();
  const encodedText = encodeURIComponent(text);
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const url = isMobile ? `whatsapp://send?text=${encodedText}` : `https://web.whatsapp.com/send?text=${encodedText}`;
  window.open(url, '_blank');
}

function makeDatabaseText() {
  const lines = [];
  const date = new Date().toISOString().slice(0, 10);

  lines.push(`SPAREPART DATABASE REPORT - ${date.toUpperCase()}`);
  lines.push(`Total Items: ${items.value.length}`);
  lines.push('');

  // Summary statistics
  const totalStock = items.value.reduce((sum, item) => sum + item.current_stock, 0);
  const availableItems = items.value.filter(item => item.current_stock > 0).length;
  const outOfStockItems = items.value.filter(item => item.current_stock === 0).length;
  const lowStockItems = items.value.filter(item => {
    if (item.current_stock === 0) return false;
    const status = getStockStatus(item);
    return status.level === 'critical' || status.level === 'low';
  }).length;

  lines.push(`📊 DATABASE SUMMARY:`);
  lines.push(`Total Stock Quantity: ${totalStock}`);
  lines.push(`Items with Stock: ${availableItems}`);
  lines.push(`Out of Stock Items: ${outOfStockItems}`);
  lines.push(`Low Stock Items: ${lowStockItems}`);
  lines.push('');

  // Detailed item list
  lines.push(`📋 DETAILED DATABASE:`);
  lines.push('');

  items.value.forEach((item, index) => {
    const status = getStockStatus(item);
    const statusEmoji = item.current_stock === 0 ? '❌' :
                       status.level === 'critical' ? '🚨' :
                       status.level === 'low' ? '⚠️' : '✅';

    lines.push(`${index + 1}. ${statusEmoji} ${item.part_name}`);
    if (item.part_number) lines.push(`   Part Number: ${item.part_number}`);
    lines.push(`   Unit: ${item.unit || '-'}`);
    if (item.storage_location) lines.push(`   Lokasi: ${item.storage_location}`);
    lines.push(`   Current Stock: ${item.current_stock}`);
    lines.push(`   Min Stock: ${item.min_stock || 0}`);
    lines.push(`   Alert Level: ${item.alert_level || 0}`);
    lines.push(`   Status: ${status.text}`);
    lines.push('');
  });

  lines.push('📅 Generated from Daily Check System');
  lines.push(`⏰ Report Time: ${new Date().toLocaleString()}`);

  return lines.join('\n');
}

async function exportDatabase() {
  try {
    // Create a simple CSV export for the database items
    const csvContent = generateDatabaseCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `database_sparepart_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('Ekspor database berhasil', { type: 'success' });
  } catch (e) {
    showToast('Gagal export database: ' + (e.message || e), { type: 'error' });
  }
}

function generateDatabaseCSV() {
  const headers = ['Part Name', 'Part Number', 'Unit', 'Lokasi Penyimpanan', 'Current Stock', 'Min Stock', 'Alert Level', 'Status'];
  const rows = [headers.join(',')];

  items.value.forEach(item => {
    const status = getStockStatus(item);
    const row = [
      `"${item.part_name}"`,
      `"${item.part_number || ''}"`,
      `"${item.unit || ''}"`,
      `"${item.storage_location || ''}"`,
      item.current_stock,
      item.min_stock || 0,
      item.alert_level || 0,
      `"${status.text}"`
    ];
    rows.push(row.join(','));
  });

  return rows.join('\n');
}

async function refreshSpare(){
  try {
    const q = new URLSearchParams({ from: spRange.from, to: spRange.to });
    if (spRange.type !== 'all') q.set('type', spRange.type);
    const res = await authFetch(`${API}/api/spareparts?${q.toString()}`);
    if (!res.ok) throw new Error(await res.text());
    const json = await res.json();
    spRecords.value = json.data || json || [];
  } catch (e) {
    console.error('Failed to refresh sparepart data:', e);
    spRecords.value = [];
    showToast('Gagal refresh data sparepart', { type: 'error' });
  }
}

async function exportSpare(){
  try {
    const params = new URLSearchParams({ from: spRange.from, to: spRange.to });
    if (spRange.type !== 'all') params.set('type', spRange.type);
    const res = await authFetch(`${API}/api/spareparts/export.xlsx?${params.toString()}`);
    if (!res.ok) throw new Error(await res.text());
    const blob = await res.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `sparepart_${spRange.from}_${spRange.to}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('Ekspor berhasil', { type: 'success' });
  } catch (e) {
    showToast('Gagal export: ' + (e.message || e), { type: 'error' });
  }
}

async function sendManualNotification(){
  if (!confirm('Kirim notifikasi manual untuk semua item low stock?')) return;

  try {
    const res = await authFetch(`${API}/api/spareparts/send-notification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: spRange.from,
        to: spRange.to,
        type: spRange.type
      })
    });

    if (!res.ok) throw new Error(await res.text());

    const result = await res.json();
    showToast(`Notifikasi berhasil dikirim: ${result.sent} item`, { type: 'success' });
  } catch (e) {
    showToast('Gagal kirim notifikasi: ' + (e.message || e), { type: 'error' });
  }
}

function getStockStatus(item) {
  const minStock = item.min_stock || 0;
  const alertLevel = item.alert_level || 0;
  const currentStock = item.current_stock || 0;

  if (currentStock <= minStock) {
    return { level: 'critical', color: 'red', text: 'CRITICAL' };
  } else if (currentStock <= alertLevel) {
    return { level: 'low', color: 'red', text: 'LOW STOCK' };
  } else if (currentStock <= alertLevel * 1.2) {
    return { level: 'near_low', color: 'yellow', text: 'NEAR LOW' };
  } else {
    return { level: 'normal', color: 'green', text: 'NORMAL' };
  }
}

function getStockHealthPercentage(item) {
  const minStock = item.min_stock || 0;
  const alertLevel = item.alert_level || 0;
  const currentStock = item.current_stock || 0;

  if (currentStock <= minStock) return 0;
  if (alertLevel <= minStock) return 100;

  const health = ((currentStock - minStock) / (alertLevel - minStock)) * 100;
  return Math.min(100, Math.max(0, Math.round(health)));
}

function getStockHealthColor(item) {
  const percentage = getStockHealthPercentage(item);
  if (percentage <= 25) return 'bg-red-500';
  if (percentage <= 50) return 'bg-orange-500';
  if (percentage <= 75) return 'bg-yellow-500';
  return 'bg-green-500';
}

function sendSparepartWA(){
  const text = makeSparepartText();
  const encodedText = encodeURIComponent(text);
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const url = isMobile ? `whatsapp://send?text=${encodedText}` : `https://web.whatsapp.com/send?text=${encodedText}`;
  window.open(url, '_blank');
}

function makeSparepartText(){
  const lines = [];
  const date = new Date().toISOString().slice(0, 10);

  lines.push(`SPAREPART STOCK REPORT - ${date.toUpperCase()}`);
  lines.push(`Filter: ${spRange.from} to ${spRange.to} (${spRange.type})`);
  lines.push('');

  let totalItems = 0;
  let criticalStock = 0;
  let lowStock = 0;
  let nearLowStock = 0;
  let normalStock = 0;

  // Analyze stock levels
  items.value.forEach(item => {
    if (item.current_stock > 0) {
      totalItems++;
      const status = getStockStatus(item);
      if (status.level === 'critical') criticalStock++;
      else if (status.level === 'low') lowStock++;
      else if (status.level === 'near_low') nearLowStock++;
      else normalStock++;
    }
  });

  // Summary with clear status breakdown
  lines.push(`📊 STOCK SUMMARY:`);
  lines.push(`Total Items Monitored: ${totalItems}`);
  lines.push(`🚨 Critical (≤ Min Stock): ${criticalStock}`);
  lines.push(`❌ Low Stock (≤ Alert Level): ${lowStock}`);
  lines.push(`⚠️ Near Low (Approaching Alert): ${nearLowStock}`);
  lines.push(`✅ Normal Stock: ${normalStock}`);
  lines.push('');

  // Priority alerts
  if (criticalStock > 0) {
    lines.push(`🚨 CRITICAL ATTENTION NEEDED:`);
    lines.push(`- ${criticalStock} items are below minimum stock level`);
    lines.push(`- Immediate restocking required`);
    lines.push(`- Production may be at risk`);
    lines.push('');
  }

  if (lowStock > 0) {
    lines.push(`❌ URGENT ATTENTION NEEDED:`);
    lines.push(`- ${lowStock} items are below alert level`);
    lines.push(`- Restocking should be prioritized`);
    lines.push('');
  }

  // Detailed item breakdown
  lines.push(`📋 DETAILED STOCK STATUS:`);
  lines.push('');

  items.value.forEach((item, index) => {
    if (item.current_stock > 0) {
      const status = getStockStatus(item);
      const healthPercent = getStockHealthPercentage(item);

      // Priority indicators
      const priorityEmoji = status.level === 'critical' ? '🔴' :
                           status.level === 'low' ? '🟠' :
                           status.level === 'near_low' ? '🟡' : '🟢';

      lines.push(`${index + 1}. ${priorityEmoji} ${item.part_name}`);
      if (item.part_number) lines.push(`   Part Number: ${item.part_number}`);
      lines.push(`   Current Stock: ${item.current_stock} ${item.unit || ''}`);
      lines.push(`   Min Stock: ${item.min_stock || 0} ${item.unit || ''}`);
      lines.push(`   Alert Level: ${item.alert_level || 0} ${item.unit || ''}`);
      lines.push(`   Status: ${status.text} (${healthPercent}% health)`);

      // Action recommendations based on status
      if (status.level === 'critical') {
        lines.push(`   💡 Action: RESTOCK IMMEDIATELY - Stock critically low`);
      } else if (status.level === 'low') {
        lines.push(`   💡 Action: Plan restocking soon - Below alert level`);
      } else if (status.level === 'near_low') {
        lines.push(`   💡 Action: Monitor usage closely - Approaching alert`);
      } else {
        lines.push(`   💡 Action: Continue normal monitoring - Stock adequate`);
      }

      lines.push('');
    }
  });

  lines.push('📅 Generated from Daily Check System');
  lines.push(`⏰ Report Time: ${new Date().toLocaleString()}`);

  return lines.join('\n');
}

async function submitSparepart(){
  try {
    if (form.kind === 'out' && !selectedItem.value) {
      showToast('Pilih item dari dropdown untuk output', { type: 'warn' });
      return;
    }
    if (form.kind === 'in' && !form.part_name) {
      showToast('Nama part wajib diisi untuk input', { type: 'warn' });
      return;
    }
    if (!form.qty) {
      showToast('Qty wajib diisi', { type: 'warn' });
      return;
    }
    if (!form.date) {
      showToast('Tanggal wajib diisi', { type: 'warn' });
      return;
    }
    if (!form.kind) {
      showToast('Tipe wajib diisi', { type: 'warn' });
      return;
    }
    if (form.kind === 'out' && form.qty > currentStock.value) {
      showToast('Qty melebihi stock tersedia', { type: 'warn' });
      return;
    }
    if (!form.used_by) {
      form.used_by = currentUser.value?.username || currentUser.value?.email || '';
    }
    const body = { ...form };
    if (form.kind === 'in') {
      body.min_stock = form.min_stock || 0;
      body.alert_level = form.alert_level || 0;
    }
    
    let url = editedId.value ? `${API}/api/spareparts/${editedId.value}` : `${API}/api/spareparts/${form.kind}`;
    let method = editedId.value ? 'PUT' : 'POST';

    const res = await authFetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(await res.text());
    showToast(`Data sparepart berhasil ${editedId.value ? 'diupdate' : 'disimpan'}`, { type: 'success' });
    resetForm();
    showForm.value = false;
    await refreshSpare();
    if (isAdmin.value) await loadItems();
  } catch (e) {
    showToast(`Gagal ${editedId.value ? 'mengupdate' : 'menyimpan'} data sparepart: ` + (e.message || e), { type: 'error' });
  }
}

function editSparepart(record) {
  editedId.value = record.id;
  form.date = record.date;
  form.kind = record.kind;
  form.machine = record.machine;
  form.part_name = record.part_name;
  form.part_number = record.part_number;
  form.qty = record.qty;
  form.unit = record.unit;
  form.min_stock = 0;
  form.alert_level = 0;
  form.used_by = record.used_by || currentUser.value?.username || currentUser.value?.email || '';
  form.note = record.note;
  if (form.kind === 'out') {
    selectedItem.value = availableItems.value.find(item => item.part_name === record.part_name && (item.part_number || '') === (record.part_number || ''));
    form.min_stock = selectedItem.value ? selectedItem.value.min_stock : 0;
    form.alert_level = selectedItem.value ? selectedItem.value.alert_level : 0;
  } else {
    selectedItem.value = null;
  }
  showForm.value = true;
  activeTab.value = 'transaksi';
  nextTick(() => {
    if (form.kind === 'out') {
      fetchStock();
    }
  });
}

function cancelEdit() {
  resetForm();
}

async function deleteSparepart(id) {
  if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;
  try {
    const res = await authFetch(`${API}/api/spareparts/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(await res.text());
    showToast('Data sparepart berhasil dihapus', { type: 'success' });
    await refreshSpare();
  } catch (e) {
    showToast('Gagal menghapus data sparepart: ' + (e.message || e), { type: 'error' });
  }
}

watch(() => form.kind, () => {
  if (form.kind === 'out') {
    fetchStock();
  }
});
watch(() => [form.part_name, form.part_number], () => {
  if (form.kind === 'out' && selectedItem.value) {
    fetchStock();
  }
});

async function fetchEmailStatus() {
  try {
    const res = await authFetch(`${API}/api/email/status`);
    emailStatus.value = await res.json();
  } catch (e) {
    console.error('Failed to fetch email status:', e);
    emailStatus.value = { connected: false, message: 'Error fetching status' };
  }
}

onMounted(async () => {
  const d = new Date();
  const today = new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
  spRange.from = today;
  spRange.to = today;
  historyRange.from = today;
  historyRange.to = today;
  await fetchEmailStatus();
  refreshSpare();
  if (activeTab.value === 'stock' || activeTab.value === 'database') {
    loadItems();
  }
  if (activeTab.value === 'history') {
    loadHistory();
  }
  fetchStock();
});
function handleBack() {
  // Handle internal navigation steps in reverse order
  if (editedId.value) {
    // Level 3: Editing a record -> Level 2: Form view
    resetForm();
    editedId.value = null;
    // Still show the form since we're going back to Level 2, not Level 1
    return true;
  } else if (showForm.value) {
    // Level 2: Form view -> Level 1: Main view
    resetForm();
    showForm.value = false;
    activeTab.value = 'transaksi';
    selectedItem.value = null;
    currentStock.value = 0;
    return true;
  }
  // No more internal steps, let main navigation handle it
  return false;
}

defineExpose({
  handleBack
});

</script>
