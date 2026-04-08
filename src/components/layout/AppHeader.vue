<template>
  <header class="app-header">
    <div class="brand">
      <img src="@/assets/logo.jpg" alt="ТГУК" class="logo-img">
      <div>
        <h1>ТГУК</h1>
        <p class="subtitle">Система управления заявками студентов</p>
      </div>
    </div>
    
    <nav class="nav" v-if="auth.isAuthenticated">
      <RouterLink to="/" exact-active-class="active">Главная</RouterLink>
      <RouterLink to="/students" exact-active-class="active">Студенты</RouterLink>
      <RouterLink to="/military-records-list" exact-active-class="active">Военный учёт</RouterLink>
      <RouterLink to="/faculties" exact-active-class="active" v-if="auth.isAdmin">Факультеты</RouterLink>
      <RouterLink to="/forms" exact-active-class="active" v-if="auth.isAdmin">Формы</RouterLink>
      <RouterLink to="/users" exact-active-class="active" v-if="auth.isAdmin">Пользователи</RouterLink>
    </nav>

    <div class="user-area" v-if="auth.isAuthenticated">
      <span class="username">{{ auth.user?.name }}</span>
      <button @click="auth.logout()" class="logout-btn" title="Выйти">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
      </button>
    </div>
  </header>
</template>

<script setup>
import { useAuthStore } from '../../stores/auth';
const auth = useAuthStore();
</script>

<style scoped>
.app-header {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.brand {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.brand h1 {
  font-size: 1.1rem;
  margin: 0;
}

.brand p {
  margin: 0.15rem 0 0;
  color: #6b7280;
  font-size: 0.9rem;
}

.logo-img {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  object-fit: cover;
}

.nav {
  display: flex;
  gap: 0.75rem;
}

.nav a {
  padding: 0.6rem 1rem;
  border-radius: 999px;
  font-weight: 500;
  color: #1d4ed8;
  border: 1px solid transparent;
}

.nav a.active {
  background: #dbeafe;
  border-color: #bfdbfe;
}

@media (max-width: 1024px) {
  .app-header {
    flex-wrap: wrap;
    padding: 0.75rem 1rem;
  }

  .nav {
    order: 3;
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 0.25rem;
  }

  .nav a {
    white-space: nowrap;
    font-size: 0.9rem;
    padding: 0.5rem 0.75rem;
  }
}

@media (max-width: 768px) {
  .app-header {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }

  .brand {
    justify-content: center;
  }

  .brand h1 {
    font-size: 0.95rem;
  }

  .subtitle {
    font-size: 0.75rem;
  }

  .logo-img {
    width: 40px;
    height: 40px;
  }

  .nav {
    display: flex;
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    gap: 0.5rem;
    padding-bottom: 0.25rem;
  }

  .nav a {
    flex: 0 0 auto;
    text-align: center;
    font-size: 0.85rem;
    padding: 0.45rem 0.7rem;
  }

  .user-area {
    justify-content: center;
    margin-left: 0;
  }
}

.subtitle {
  margin: 0;
  font-size: 0.85rem;
  color: #6b7280;
}

.user-area {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-left: auto;
  flex-shrink: 0;
}

.username {
  font-weight: 500;
  color: #374151;
  white-space: nowrap;
}

.logout-btn {
  background: none;
  border: 1px solid #e5e7eb;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 0.5rem;
  border-radius: 0.5rem;
  transition: background 0.2s;
}

.logout-btn:hover {
  background: #f3f4f6;
}
</style>


