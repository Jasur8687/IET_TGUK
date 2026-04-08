<template>
  <div class="toast-container" aria-live="polite">
    <div v-for="m in store.messages" :key="m.id" :class="['toast', m.type]">
      <div class="toast-body">{{ m.text }}</div>
      <button class="toast-close" @click="store.remove(m.id)">✕</button>
    </div>
  </div>
</template>

<script setup>
import { useToastStore } from '../stores/toast';
const store = useToastStore();
</script>

<style scoped>
.toast-container {
  position: fixed;
  right: 16px;
  bottom: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 1200;
}
.toast {
  min-width: 220px;
  max-width: 360px;
  padding: 10px 12px;
  border-radius: 6px;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.12);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.toast.success { background: #16a34a; }
.toast.error { background: #dc2626; }
.toast-body { flex: 1; padding-right: 8px; }
.toast-close { background: transparent; border: none; color: rgba(255,255,255,0.9); cursor: pointer; font-size: 14px; }
</style>
