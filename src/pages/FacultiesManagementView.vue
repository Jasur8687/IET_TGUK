<template>
  <div class="faculties-management">
    <div class="container">
      <div class="header-actions">
        <h1>Управление факультетами и специальностями</h1>
        <div class="action-buttons">
          <button class="btn-secondary" @click="exportToJson" title="Экспортировать данные">
            ⬇️ Экспорт
          </button>
          <button class="btn-secondary" @click="importFromJson" title="Импортировать данные">
            ⬆️ Импорт
          </button>
          <button class="btn-danger" @click="resetToDefault" title="Сбросить на исходные данные">
            🔄 Сброс
          </button>
        </div>
      </div>

      <div class="management-grid">
        <!-- Левая колонка: Факультеты -->
        <div class="faculties-section">
          <div class="section-header">
            <h2>Факультеты</h2>
            <button class="btn-add" @click="showAddFacultyModal = true">+ Добавить</button>
          </div>

          <div class="faculties-list">
            <div
              v-for="faculty in faculties.getFaculties()"
              :key="faculty.id"
              class="faculty-item"
              :class="{ active: selectedFacultyId === faculty.id }"
              @click="selectFaculty(faculty.id)"
            >
              <div class="faculty-info">
                <p class="faculty-name">{{ faculty.nameRu }}</p>
                <p class="faculty-name-tj">{{ faculty.name }}</p>
                <p class="specialty-count">Специальностей: {{ faculty.specialties.length }}</p>
              </div>
              <div class="faculty-actions">
                <button
                  class="btn-edit"
                  @click.stop="editFaculty(faculty)"
                  title="Редактировать факультет"
                >
                  ✎
                </button>
                <button
                  class="btn-delete"
                  @click.stop="deleteFacultyConfirm(faculty.id)"
                  title="Удалить факультет"
                >
                  ✕
                </button>
              </div>
            </div>

            <div v-if="faculties.getFaculties().length === 0" class="empty-message">
              Нет факультетов. Добавьте первый факультет.
            </div>
          </div>
        </div>

        <!-- Правая колонка: Специальности -->
        <div class="specialties-section">
          <div class="section-header">
            <h2 v-if="selectedFaculty">
              Специальности: {{ selectedFaculty.nameRu }}
            </h2>
            <h2 v-else>Выберите факультет</h2>
            <button
              v-if="selectedFaculty"
              class="btn-add"
              @click="showAddSpecialtyModal = true"
            >
              + Добавить
            </button>
          </div>

          <div class="specialties-list" v-if="selectedFaculty">
            <div
              v-for="specialty in selectedFaculty.specialties"
              :key="specialty.id"
              class="specialty-item"
            >
              <div class="specialty-info">
                <p class="specialty-code">{{ specialty.code }}</p>
                <p class="specialty-name">{{ specialty.nameRu }}</p>
                <p class="specialty-name-tj">{{ specialty.name }}</p>
                <p class="specialty-group">Группа: {{ specialty.group }}</p>
              </div>
              <div class="specialty-actions">
                <button
                  class="btn-edit"
                  @click="editSpecialty(specialty)"
                  title="Редактировать"
                >
                  ✎
                </button>
                <button
                  class="btn-delete"
                  @click="deleteSpecialtyConfirm(specialty.id)"
                  title="Удалить"
                >
                  ✕
                </button>
              </div>
            </div>

            <div v-if="selectedFaculty.specialties.length === 0" class="empty-message">
              Нет специальностей. Добавьте первую специальность.
            </div>
          </div>

          <div v-else class="empty-placeholder">
            Выберите факультет из списка слева
          </div>
        </div>
      </div>

      <!-- Модал добавления факультета -->
      <div v-if="showAddFacultyModal" class="modal-overlay" @click.self="closeFacultyModal">
        <div class="modal">
          <div class="modal-header">
            <h3>{{ editingFaculty ? 'Редактировать факультет' : 'Добавить новый факультет' }}</h3>
            <button class="btn-close" @click="closeFacultyModal">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>ID факультета:</label>
              <input v-model="newFacultyForm.id" type="text" placeholder="innovation" :readonly="editingFaculty" />
            </div>
            <div class="form-group">
              <label>Название (таджикский):</label>
              <input v-model="newFacultyForm.name" type="text" placeholder="Иқтисодиёт..." />
            </div>
            <div class="form-group">
              <label>Название (русский):</label>
              <input v-model="newFacultyForm.nameRu" type="text" placeholder="Экономика..." />
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-cancel" @click="closeFacultyModal">Отмена</button>
            <button class="btn-save" @click="saveFaculty">Сохранить</button>
          </div>
        </div>
      </div>

      <!-- Модал добавления/редактирования специальности -->
      <div v-if="showAddSpecialtyModal" class="modal-overlay" @click.self="showAddSpecialtyModal = false">
        <div class="modal">
          <div class="modal-header">
            <h3>{{ editingSpecialty ? 'Редактировать специальность' : 'Добавить специальность' }}</h3>
            <button class="btn-close" @click="showAddSpecialtyModal = false">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Код специальности:</label>
              <input v-model="newSpecialtyForm.code" type="text" placeholder="1-400101" />
            </div>
            <div class="form-group">
              <label>Название (таджикский):</label>
              <input v-model="newSpecialtyForm.name" type="text" placeholder="Таъмини барномавии..." />
            </div>
            <div class="form-group">
              <label>Название (русский):</label>
              <input v-model="newSpecialtyForm.nameRu" type="text" placeholder="Программное обеспечение..." />
            </div>
            <div class="form-group">
              <label>Группа:</label>
              <input v-model.number="newSpecialtyForm.group" type="number" min="1" max="10" />
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-cancel" @click="showAddSpecialtyModal = false">Отмена</button>
            <button class="btn-save" @click="saveSpecialty">Сохранить</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useFacultiesStore } from '../stores/faculties';

const faculties = useFacultiesStore();
const selectedFacultyId = ref(null);

const showAddFacultyModal = ref(false);
const showAddSpecialtyModal = ref(false);
const editingFaculty = ref(null);
const editingSpecialty = ref(null);

const newFacultyForm = ref({
  id: '',
  name: '',
  nameRu: '',
});

const newSpecialtyForm = ref({
  id: '',
  code: '',
  name: '',
  nameRu: '',
  group: 1,
});

const selectedFaculty = computed(() => {
  return selectedFacultyId.value ? faculties.getFacultyById(selectedFacultyId.value) : null;
});

const selectFaculty = (id) => {
  selectedFacultyId.value = id;
};

const editFaculty = (faculty) => {
  editingFaculty.value = faculty;
  newFacultyForm.value = { ...faculty };
  showAddFacultyModal.value = true;
};

const saveFaculty = () => {
  if (!newFacultyForm.value.id || !newFacultyForm.value.name || !newFacultyForm.value.nameRu) {
    alert('Заполните все поля');
    return;
  }

  if (editingFaculty.value) {
    // Обновляем существующий факультет
    faculties.updateFaculty(editingFaculty.value.id, newFacultyForm.value);
  } else {
    // Добавляем новый факультет
    faculties.addFaculty(newFacultyForm.value);
  }

  newFacultyForm.value = { id: '', name: '', nameRu: '' };
  editingFaculty.value = null;
  showAddFacultyModal.value = false;
};

const deleteFacultyConfirm = (id) => {
  if (confirm('Вы уверены? Это удалит факультет и все его специальности.')) {
    faculties.deleteFaculty(id);
  }
};

const editSpecialty = (specialty) => {
  editingSpecialty.value = specialty;
  newSpecialtyForm.value = { ...specialty };
  showAddSpecialtyModal.value = true;
};

const saveSpecialty = async () => {
  if (!selectedFacultyId.value) {
    alert('Выберите факультет');
    return;
  }

  if (!newSpecialtyForm.value.code || !newSpecialtyForm.value.name || !newSpecialtyForm.value.nameRu) {
    alert('Заполните все поля');
    return;
  }

  if (!newSpecialtyForm.value.id) {
    newSpecialtyForm.value.id = newSpecialtyForm.value.code;
  }

  try {
    if (editingSpecialty.value) {
      await faculties.updateSpecialty(selectedFacultyId.value, editingSpecialty.value.id, newSpecialtyForm.value);
    } else {
      await faculties.addSpecialty(selectedFacultyId.value, newSpecialtyForm.value);
    }

    newSpecialtyForm.value = { id: '', code: '', name: '', nameRu: '', group: 1 };
    editingSpecialty.value = null;
    showAddSpecialtyModal.value = false;
  } catch (error) {
    alert('Ошибка при сохранении специальности: ' + error.message);
  }
};

const deleteSpecialtyConfirm = (id) => {
  if (confirm('Вы уверены?')) {
    faculties.deleteSpecialty(selectedFacultyId.value, id);
  }
};

const exportToJson = () => {
  const data = faculties.exportData();
  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `faculties-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

const importFromJson = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (faculties.importData(data)) {
          alert('✅ Данные успешно импортированы!');
        } else {
          alert('❌ Неверный формат файла');
        }
      } catch (error) {
        alert('❌ Ошибка при чтении файла: ' + error.message);
      }
    };
    reader.readAsText(file);
  };
  input.click();
};

const resetToDefault = () => {
  if (confirm('Вы уверены? Все ваши изменения будут потеряны и будут восстановлены исходные данные.')) {
    faculties.resetToDefault();
    alert('✅ Данные сброшены на исходные значения');
  }
};

const closeFacultyModal = () => {
  showAddFacultyModal.value = false;
  editingFaculty.value = null;
  newFacultyForm.value = { id: '', name: '', nameRu: '' };
};
</script>

<style scoped>
.faculties-management {
  padding: 2rem;
  background-color: #f9fafb;
  min-height: 100vh;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  gap: 1rem;
  flex-wrap: wrap;
}

h1 {
  font-size: 2rem;
  color: #1f2937;
  margin: 0;
  font-weight: 600;
}

.action-buttons {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.management-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.faculties-section,
.specialties-section {
  background: white;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e5e7eb;
}

.section-header h2 {
  font-size: 1.25rem;
  color: #1f2937;
  margin: 0;
}

.faculties-list,
.specialties-list {
  max-height: 600px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.faculty-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s;
  background-color: #f9fafb;
}

.faculty-item:hover {
  border-color: #3b82f6;
  background-color: #f0f9ff;
}

.faculty-item.active {
  border-color: #3b82f6;
  background-color: #eff6ff;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.faculty-info {
  flex: 1;
}

.faculty-name {
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.25rem 0;
}

.faculty-name-tj {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0 0 0.5rem 0;
}

.specialty-count {
  font-size: 0.75rem;
  color: #9ca3af;
  margin: 0;
}

.faculty-actions {
  display: flex;
  gap: 0.5rem;
}

.specialty-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  background-color: #f9fafb;
  transition: all 0.2s;
}

.specialty-item:hover {
  background-color: #f3f4f6;
  border-color: #d1d5db;
}

.specialty-info {
  flex: 1;
}

.specialty-code {
  font-weight: 600;
  color: #1f2937;
  font-size: 0.875rem;
  margin: 0 0 0.25rem 0;
}

.specialty-name {
  color: #1f2937;
  margin: 0.25rem 0;
  font-size: 0.9375rem;
  font-weight: 500;
}

.specialty-name-tj {
  font-size: 0.75rem;
  color: #6b7280;
  margin: 0.25rem 0 0.5rem 0;
}

.specialty-group {
  font-size: 0.75rem;
  color: #9ca3af;
  margin: 0;
}

.specialty-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-add,
.btn-edit,
.btn-delete,
.btn-secondary,
.btn-danger {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-add {
  background-color: #3b82f6;
  color: white;
  font-size: 0.9375rem;
}

.btn-add:hover {
  background-color: #2563eb;
}

.btn-edit {
  background-color: #10b981;
  color: white;
  padding: 0.5rem 0.75rem;
  font-size: 1rem;
}

.btn-edit:hover {
  background-color: #059669;
}

.btn-delete {
  background-color: #ef4444;
  color: white;
  padding: 0.5rem 0.75rem;
  font-size: 1rem;
}

.btn-delete:hover {
  background-color: #dc2626;
}

.btn-secondary {
  background-color: #6b7280;
  color: white;
  font-size: 0.9375rem;
}

.btn-secondary:hover {
  background-color: #4b5563;
}

.btn-danger {
  background-color: #f97316;
  color: white;
  font-size: 0.9375rem;
}

.btn-delete:hover {
  background-color: #dc2626;
}

.btn-danger:hover {
  background-color: #ea580c;
}

.empty-message {
  text-align: center;
  color: #9ca3af;
  padding: 2rem 1rem;
  font-size: 0.9375rem;
}

.empty-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #9ca3af;
  font-size: 1rem;
}

/* Модальные окна */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}

.modal {
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 20px 25px rgba(0, 0, 0, 0.15);
  max-width: 500px;
  width: 90%;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: #1f2937;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  transition: color 0.2s;
}

.btn-close:hover {
  color: #1f2937;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #374151;
  font-size: 0.9375rem;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group input[readonly] {
  background-color: #f9fafb;
  color: #6b7280;
  cursor: not-allowed;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.btn-cancel,
.btn-save {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background-color: #e5e7eb;
  color: #1f2937;
}

.btn-cancel:hover {
  background-color: #d1d5db;
}

.btn-save {
  background-color: #3b82f6;
  color: white;
}

.btn-save:hover {
  background-color: #2563eb;
}

@media (max-width: 1024px) {
  .management-grid {
    grid-template-columns: 1fr;
  }
}
</style>
