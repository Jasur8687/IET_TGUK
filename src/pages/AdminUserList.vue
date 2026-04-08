<template>
  <div class="page-container">
    <header class="page-header">
      <div class="header-content">
        <div class="title-row">
          <h1>👥 Пользователи системы</h1>
          <button @click="showAddModal = true" class="btn btn-primary">
            ➕ Добавить пользователя
          </button>
        </div>
        <p class="text-subtitle">Управление доступом к системе</p>
      </div>
    </header>

    <div class="loading-state" v-if="loading">
      Загрузка...
    </div>

    <div class="error-state" v-else-if="error">
      {{ error }}
    </div>

    <div class="content-wrapper" v-else>
      <div class="card">
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Имя</th>
                <th>Логин</th>
                <th>Роль</th>
                <th>Статус</th>
                <th>Дата регистрации</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in users" :key="user.id">
                <td>#{{ user.id }}</td>
                <td class="font-medium">{{ user.name }}</td>
                <td>{{ user.username }}</td>
                <td>
                  <span :class="['badge', user.role === 'admin' ? 'badge-primary' : 'badge-gray']">
                    {{ user.role === 'admin' ? 'Администратор' : 'Пользователь' }}
                  </span>
                </td>
                <td>
                  <button 
                    @click="toggleUserStatus(user)"
                    :class="['status-pill', user.isActive !== false ? 'active' : 'inactive']"
                    :disabled="user.role === 'admin' && user.id === auth.user?.id"
                  >
                    {{ user.isActive !== false ? 'Активен' : 'Заблокирован' }}
                  </button>
                </td>
                <td>{{ formatDate(user.createdAt) }}</td>
                <td>
                  <div class="actions">
                    <button 
                      v-if="user.role !== 'admin'"
                      @click="deleteUser(user.id)" 
                      class="btn-icon btn-danger" 
                      title="Удалить пользователя"
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal for adding user -->
    <div v-if="showAddModal" class="modal-overlay" @click.self="showAddModal = false">
      <div class="modal-card">
        <h3>Новый пользователь</h3>
        <form @submit.prevent="createUser" class="modal-form">
          <div class="form-group">
            <label>ФИО</label>
            <input v-model="newUserForm.name" type="text" required placeholder="Иванов Иван">
          </div>
          <div class="form-group">
            <label>Логин</label>
            <input v-model="newUserForm.username" type="text" required placeholder="user123">
          </div>
          <div class="form-group">
            <label>Пароль</label>
            <input v-model="newUserForm.password" type="password" required placeholder="••••••">
          </div>
          <div class="form-group">
            <label>Роль</label>
            <select v-model="newUserForm.role">
              <option value="user">Пользователь</option>
              <option value="admin">Администратор</option>
            </select>
          </div>
          <div class="modal-actions">
            <button type="button" @click="showAddModal = false" class="btn btn-secondary">Отмена</button>
            <button type="submit" class="btn btn-primary" :disabled="creating">
              {{ creating ? 'Создание...' : 'Создать' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const users = ref([]);
const loading = ref(true);
const creating = ref(false);
const error = ref('');
const showAddModal = ref(false);

const newUserForm = reactive({
  name: '',
  username: '',
  password: '',
  role: 'user'
});

const formatDate = (isoString) => {
  if (!isoString) return '-';
  return new Date(isoString).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const fetchUsers = async () => {
  try {
    const response = await fetch('/api/users');
    if (!response.ok) throw new Error('Ошибка при получении списка пользователей');
    users.value = await response.json();
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
};

const createUser = async () => {
  creating.value = true;
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUserForm)
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Ошибка при создании пользователя');
    }

    showAddModal.value = false;
    // Reset form
    newUserForm.name = '';
    newUserForm.username = '';
    newUserForm.password = '';
    newUserForm.role = 'user';
    
    await fetchUsers();
  } catch (e) {
    alert(e.message);
  } finally {
    creating.value = false;
  }
};

const toggleUserStatus = async (user) => {
  const newStatus = user.isActive === false;
  try {
    const response = await fetch(`/api/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: newStatus })
    });

    if (!response.ok) throw new Error('Ошибка при обновлении статуса');
    
    user.isActive = newStatus;
  } catch (e) {
    alert(e.message);
  }
};

const deleteUser = async (id) => {
  if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) return;

  try {
    const response = await fetch(`/api/users/${id}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Ошибка при удалении пользователя');
    }

    await fetchUsers();
  } catch (e) {
    alert(e.message);
  }
};

onMounted(() => {
  fetchUsers();
});
</script>

<style scoped>
.page-container {
  padding-bottom: 2rem;
}

.page-header {
  margin-bottom: 2rem;
  background: white;
  padding: 2rem;
  border-radius: 1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
}

.title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  margin: 0;
  font-size: 1.875rem;
  color: #111827;
}

.text-subtitle {
  color: #6b7280;
  margin: 0.5rem 0 0;
}

.card {
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 1rem 1.5rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.data-table th {
  background-color: #f9fafb;
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.data-table tr:hover {
  background-color: #f9fafb;
}

.badge {
  display: inline-flex;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge-primary { background-color: #dbeafe; color: #1e40af; }
.badge-gray { background-color: #f3f4f6; color: #374151; }

.status-pill {
  border: none;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.status-pill.active { background-color: #dcfce7; color: #166534; }
.status-pill.inactive { background-color: #fee2e2; color: #991b1b; }
.status-pill:hover:not(:disabled) { opacity: 0.8; }
.status-pill:disabled { cursor: not-allowed; opacity: 0.6; }

.btn {
  padding: 0.625rem 1.25rem;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.btn-primary { background: #3b82f6; color: white; }
.btn-primary:hover { background: #2563eb; }
.btn-secondary { background: #f3f4f6; color: #374151; border-color: #d1d5db; }
.btn-secondary:hover { background: #e5e7eb; }

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 0.375rem;
}

.btn-danger { color: #ef4444; }
.btn-danger:hover { background-color: #fee2e2; }

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  background: white;
  padding: 2rem;
  border-radius: 1rem;
  width: 100%;
  max-width: 450px;
  box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);
}

.modal-form .form-group {
  margin-bottom: 1rem;
}

.modal-form label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.modal-form input, .modal-form select {
  width: 100%;
  padding: 0.625rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.loading-state, .error-state {
  text-align: center;
  padding: 3rem;
  color: #6b7280;
}
</style>
