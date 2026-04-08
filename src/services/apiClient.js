// API клиент для работы с MySQL backend

// Используем относительный путь /api — работает и на localhost (dev),
// и при раздаче через Express на порту 3000 (production в сети)
const API_URL = '/api';


// Утилита для обработки ответов
async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || 'Something went wrong');
  }
  return response.json();
}

// ============= APPLICATIONS API =============

export const applicationsApi = {
  // Получить все заявки
  async getAll() {
    const response = await fetch(`${API_URL}/applications`);
    return handleResponse(response);
  },

  // Получить заявку по ID
  async getById(id) {
    const response = await fetch(`${API_URL}/applications/${id}`);
    return handleResponse(response);
  },

  // Создать заявку
  async create(data) {
    const response = await fetch(`${API_URL}/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  // Обновить заявку
  async update(id, data) {
    const response = await fetch(`${API_URL}/applications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  // Удалить заявку
  async delete(id) {
    const response = await fetch(`${API_URL}/applications/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(response);
  }
};

// ============= MILITARY RECORDS API =============

export const militaryRecordsApi = {
  // Получить все военные учёты
  async getAll() {
    const response = await fetch(`${API_URL}/military-records`);
    return handleResponse(response);
  },

  // Получить военный учёт по ID
  async getById(id) {
    const response = await fetch(`${API_URL}/military-records/${id}`);
    return handleResponse(response);
  },

  // Создать военный учёт
  async create(data) {
    const response = await fetch(`${API_URL}/military-records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  // Обновить военный учёт
  async update(id, data) {
    const response = await fetch(`${API_URL}/military-records/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  // Удалить военный учёт
  async delete(id) {
    const response = await fetch(`${API_URL}/military-records/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(response);
  }
};

// ============= STATS API =============

export const statsApi = {
  async getStats() {
    const response = await fetch(`${API_URL}/stats`);
    return handleResponse(response);
  }
};

// ============= HEALTH CHECK =============

export async function checkHealth() {
  try {
    const response = await fetch(`${API_URL}/health`);
    return handleResponse(response);
  } catch (error) {
    console.error('Server health check failed:', error);
    return { status: 'ERROR', message: error.message };
  }
}
