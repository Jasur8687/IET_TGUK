import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useToastStore = defineStore('toast', () => {
  const messages = ref([]);

  function push(msg) {
    messages.value.push(msg);
  }

  function remove(id) {
    messages.value = messages.value.filter((m) => m.id !== id);
  }

  function show(text, type = 'success', timeout = 4000) {
    const id = Date.now() + Math.random();
    const msg = { id, text, type };
    push(msg);
    if (timeout > 0) setTimeout(() => remove(id), timeout);
    return id;
  }

  function success(text, timeout = 4000) {
    return show(text, 'success', timeout);
  }

  function error(text, timeout = 6000) {
    return show(text, 'error', timeout);
  }

  return { messages, push, remove, show, success, error };
});
