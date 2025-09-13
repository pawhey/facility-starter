<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <div class="text-lg font-bold">DAILY CHECK</div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="step">Buka form di portal</div>
        <div class="arrow">→</div>
        <div class="step">Isi form</div>
        <div class="arrow">→</div>
        <div class="step">Data masuk dashboard</div>
        <div class="arrow">→</div>
        <div class="step">Ready to download</div>
      </div>
    </section>

    <section class="space-y-3">
      <div class="text-lg font-bold">TPM</div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="step green">Buka form TPM</div>
        <div class="arrow">→</div>
        <div class="step green">Pilih kategori</div>
        <div class="arrow">→</div>
        <div class="step green">Isi setelah dikerjakan</div>
        <div class="arrow">→</div>
        <div class="step green">Masuk ke portal (Admin)</div>
        <div class="arrow">→</div>
        <div class="step green">Siap di-approve</div>
      </div>
    </section>

    <section class="space-y-3">
      <div class="text-lg font-bold">CORRECTIVE / WO</div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="step brown">Buka form WO</div>
        <div class="arrow">→</div>
        <div class="step brown">Pilih kategori</div>
        <div class="arrow">→</div>
        <div class="step brown">Isi form WO & Submit</div>
        <div class="arrow">→</div>
        <div class="step brown">Notif ke Admin & WA</div>
        <div class="arrow">→</div>
        <div class="step brown">Admin beri instruksi</div>
      </div>
      <div class="flex flex-wrap items-center gap-2 ml-10">
        <div class="step brown">Teknisi mengerjakan WO</div>
        <div class="arrow">→</div>
        <div class="step brown">Teknisi isi WO digital</div>
        <div class="arrow">→</div>
        <div class="step brown">Submit</div>
      </div>
    </section>
  </div>
</template>

<script setup>
</script>

<style scoped>
.step{ @apply rounded-xl px-4 py-2 bg-[#2a53ff] text-white shadow; }
.step.green{ @apply bg-[#1aa786]; }
.step.brown{ background:#8b6c5a; color:#fff; border-radius:0.75rem; padding:0.5rem 1rem; box-shadow:0 2px 6px rgba(0,0,0,.15) }
.arrow{ @apply text-xl text-gray-500; }
</style>

