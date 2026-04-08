<template>
  <form class="form" @submit.prevent="handleSubmit">
    <div class="form-section">
      <h3>Общие данные</h3>
      <div class="fields two-columns">
        <label>
          <span>Фамилия *</span>
          <input v-model.trim="form.lastName" type="text" placeholder="Додов" required />
        </label>
        <label>
          <span>Имя *</span>
          <input v-model.trim="form.firstName" type="text" placeholder="Абдумалик" required />
        </label>
        <label>
          <span>Отчество</span>
          <input v-model.trim="form.middleName" type="text" placeholder="Абдумаликович" />
        </label>
        <div class="photo-upload">
          <span>Фото студента (3x4)</span>
          <div class="photo-actions">
            <input ref="fileInput" type="file" @change="handlePhotoUpload" accept="image/*" />
            <button type="button" class="camera-button" @click.stop="openCamera">Камера</button>
          </div>
          <div v-if="cameraActive" class="camera-box" @click.stop>
            <div class="camera-view">
              <video ref="cameraVideo" autoplay muted playsinline></video>
              <div class="camera-frame" aria-hidden="true"></div>
            </div>
            <div class="camera-actions">
              <button type="button" class="camera-action primary" @click.stop="capturePhoto">Сделать фото</button>
              <button type="button" class="camera-action" @click.stop="closeCamera">Закрыть</button>
            </div>
            <div v-if="cameraError" class="camera-error">{{ cameraError }}</div>
          </div>
          <div v-if="form.photo" class="photo-preview">
            <img :src="form.photo" alt="Фото" />
            <button type="button" @click.stop="removePhoto" class="remove-photo">✕</button>
          </div>
          <small class="muted">Можно выбрать файл или сделать фото — изображение будет обрезано под 3x4.</small>
        </div>
        <label>
          <span>Адрес проживания *</span>
          <input v-model.trim="form.address" type="text" placeholder="8 микрорайон, дом 30, кв. 77" required />
        </label>
        <label>
          <span>Номер школы / лицея</span>
          <input v-model.trim="form.schoolNumber" type="text" placeholder="№ 25" />
        </label>
        <label>
          <span>Название школы (гимназия, лицей)</span>
          <input v-model.trim="form.schoolName" type="text" placeholder="Мактаби Рустамов" />
        </label>
        <label>
          <span>Год выпуска</span>
          <input v-model.trim="form.graduationYear" type="text" placeholder="2025" />
        </label>
      </div>
    </div>

    <div class="form-section">
      <h3>Параметры заявки</h3>
      <div class="fields two-columns">
        <label>
          <span>Шакли таҳсил / форма обучения *</span>
          <select v-model="form.studyForm" required>
            <option value="">-- Интихоб кунед --</option>
            <option value="рӯзона">Рӯзона (очная)</option>
            <option value="гоибона">Гоибона (заочная)</option>
            <option value="фосилави">Фосилави (модульная/дистанционная)</option>
          </select>
        </label>
        <label>
          <span>Факультет *</span>
          <select v-model="form.facultyId" @change="onFacultyChange" required>
            <option value="">-- Интихоб кунед --</option>
            <option v-for="faculty in faculties" :key="faculty.id" :value="faculty.id">
              {{ faculty.name }}
            </option>
          </select>
        </label>
        <label>
          <span>Ихтисос / специальность *</span>
          <select v-model="form.specialtyId" :disabled="!form.facultyId" required>
            <option value="">-- Аввал факултетро интихоб кунед --</option>
            <option v-for="specialty in availableSpecialties" :key="specialty.id" :value="specialty.id">
              {{ specialty.code }} - {{ specialty.name }}
            </option>
          </select>
        </label>
        <label>
          <span>Гурӯҳи ихтисос</span>
          <input :value="specialtyGroupLabel" type="text" readonly placeholder="Автоматически" />
        </label>
        <!-- 'Барнома / кафедра' и 'Гуруҳ / индекс' удалены по требованию -->
        <label>
          <span>Забони таҳсил / язык обучения</span>
          <select v-model="form.language">
            <option value="">-- Интихоб кунед --</option>
            <option value="тоҷикӣ">Тоҷикӣ</option>
            <option value="русӣ">Русӣ</option>
            <option value="англисӣ">Английский (English)</option>
          </select>
        </label>
        <label>
          <span>Ба хобгоҳ эҳтиёҷмандам / Нуждаюсь в общежитии</span>
          <select v-model="form.dormitoryNeed">
            <option value="">-- Интихоб кунед --</option>
            <option value="Ҳа">Ҳа (Да)</option>
            <option value="Не">Не (Нет)</option>
          </select>
        </label>
      </div>
    </div>

    <div class="form-section">
      <h3>Личные данные</h3>
      <div class="fields two-columns">
        <label>
          <span>Ҷинс / Пол</span>
          <div class="radio-group">
            <label class="radio-label">
              <input v-model="form.gender" type="radio" value="мард" />
              <span>Мард (мужчина)</span>
            </label>
            <label class="radio-label">
              <input v-model="form.gender" type="radio" value="зан" />
              <span>Зан (женщина)</span>
            </label>
          </div>
        </label>
        <label>
          <span>Дата рождения</span>
          <input v-model="form.birthDate" type="date" />
        </label>
        <label>
          <span>Место рождения</span>
          <input v-model.trim="form.birthPlace" type="text" placeholder="ш. Гузар" />
        </label>
        <label>
          <span>Мансубияти иҷтимоӣ</span>
          <input v-model.trim="form.socialStatus" type="text" placeholder="коргар" />
        </label>
      </div>
    </div>

    <div class="form-section">
      <h3>Родители / опекуны</h3>
      <div class="fields two-columns">
        <label>
          <span>Отец — ФИО</span>
          <input v-model.trim="form.fatherName" type="text" placeholder="Додов Абдумалик Абдумаликович" />
        </label>
        <label>
          <span>Отец — место работы / должность</span>
          <input v-model.trim="form.fatherJob" type="text" placeholder="Сардор, Идора" />
        </label>
        <label>
          <span>Отец — телефон</span>
          <input v-model.trim="form.fatherPhone" type="tel" placeholder="+992 92 744 88 74" />
        </label>
        <label>
          <span>Мать — ФИО</span>
          <input v-model.trim="form.motherName" type="text" placeholder="Додобоева Парвина" />
        </label>
        <label>
          <span>Мать — место работы / должность</span>
          <input v-model.trim="form.motherJob" type="text" placeholder="Ҳомушин" />
        </label>
        <label>
          <span>Мать — телефон</span>
          <input v-model.trim="form.motherPhone" type="tel" placeholder="+992 92 744 88 70" />
        </label>
      </div>
    </div>

    <div class="form-section">
      <h3>Контакт и подача</h3>
      <div class="fields two-columns">
        <label>
          <span>Телефон для связи</span>
          <input v-model.trim="form.contactPhone" type="tel" placeholder="+992 92 744 88 74" />
        </label>
        <label>
          <span>Доп. информация</span>
          <input v-model.trim="form.extraInfo" type="text" placeholder="Маълумоти иловагӣ" />
        </label>
        <label>
          <span>Номер регистрации заявления</span>
          <input v-model.trim="form.applicationNumber" type="text" placeholder="№ 58" />
        </label>
        <label>
          <span>Дата подачи заявления</span>
          <input v-model="form.applicationDate" type="date" />
        </label>
        <label>
          <span>Ба қоидаҳои қабул шинос шудам / Ознакомлен с правилами приема</span>
          <select v-model="form.rulesAcknowledged">
            <option value="">-- Интихоб кунед --</option>
            <option value="ҳа">Ҳа (Да)</option>
            <option value="не">Не (Нет)</option>
          </select>
        </label>
      </div>
    </div>

    <div class="actions">
      <button type="button" class="ghost" @click="resetForm">Очистить</button>
      <button type="submit" class="primary">Сохранить заявку</button>
    </div>
  </form>
</template>

<script setup>
import { reactive, watch, computed, ref, onUnmounted, nextTick } from 'vue';
import { useFacultiesStore } from '../stores/faculties';

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['update:modelValue', 'save']);

const facultiesStore = useFacultiesStore();

const defaultState = () => ({
  fullName: '',
  lastName: '',
  firstName: '',
  middleName: '',
  photo: '',
  address: '',
  schoolName: '',
  schoolNumber: '',
  graduationYear: '',
  gender: '',
  studyForm: '',
  facultyId: '',
  specialtyId: '',
  specialty: '',
  specialtyGroup: '',
  facultyName: '',
  // programName и groupCode удалены
  language: '',
  dormitoryNeed: '',
  birthDate: '',
  birthPlace: '',
  socialStatus: '',
  fatherName: '',
  fatherJob: '',
  fatherPhone: '',
  motherName: '',
  motherJob: '',
  motherPhone: '',
  contactPhone: '',
  extraInfo: '',
  applicationNumber: '',
  applicationDate: '',
  rulesAcknowledged: '',
});

const form = reactive({ ...defaultState(), ...props.modelValue });
const fileInput = ref(null);
const cameraVideo = ref(null);
const cameraActive = ref(false);
const cameraError = ref('');
let cameraStream = null;

const faculties = computed(() => facultiesStore.getFaculties());

const availableSpecialties = computed(() => {
  if (!form.facultyId) return [];
  return facultiesStore.getSpecialtiesByFacultyId(form.facultyId);
});

const specialtyGroupLabel = computed(() => {
  if (!form.specialtyGroup) return '';
  return `Гурӯҳи ихтисосҳои ${form.specialtyGroup}`;
});

function onFacultyChange() {
  // Сбросить выбранный ихтисос при смене факультета
  form.specialtyId = '';
  form.specialty = '';
  form.specialtyGroup = '';
  form.facultyName = '';
  
  // Установить название факультета
  const faculty = facultiesStore.getFacultyById(form.facultyId);
  if (faculty) {
    form.facultyName = faculty.name;
  }
}

// Следить за изменением ихтисоса
watch(() => form.specialtyId, (newId) => {
  if (newId && form.facultyId) {
    const specialty = facultiesStore.getSpecialtiesByFacultyId(form.facultyId).find(s => s.id === newId);
    if (specialty) {
      form.specialty = `${specialty.code} - ${specialty.name}`;
      form.specialtyGroup = specialty.group ? String(specialty.group) : '';
    }
  } else {
    form.specialty = '';
    form.specialtyGroup = '';
  }
});

watch(
  () => props.modelValue,
  (next) => {
    Object.assign(form, defaultState(), next);
    // если пришёл fullName как строка — разбиваем на части, если части пусты
    if (form.fullName && !form.lastName && !form.firstName && !form.middleName) {
      const parts = form.fullName.trim().split(/\s+/);
      if (parts.length === 1) {
        form.lastName = parts[0];
      } else if (parts.length === 2) {
        form.lastName = parts[0];
        form.firstName = parts[1];
      } else if (parts.length >= 3) {
        form.lastName = parts[0];
        form.firstName = parts[1];
        form.middleName = parts.slice(2).join(' ');
      }
    }
  },
  { deep: true }
);

watch(
  form,
  () => {
    // держим fullName в согласованном виде
    form.fullName = [form.lastName, form.firstName, form.middleName].filter(Boolean).join(' ');
    emit('update:modelValue', { ...form });
  },
  { deep: true }
);

function handleSubmit() {
  if (!form.fullName || !form.studyForm || !form.facultyId || !form.specialtyId) {
    alert('Заполните обязательные поля: ФИО, форма обучения, факультет и ихтисос.');
    return;
  }

  emit('save', { ...form });
  // НЕ очищаем форму - данные остаются для редактирования
  // resetForm();
}

function resetForm() {
  Object.assign(form, defaultState());
}

async function handlePhotoUpload(event) {
  const input = event.target;
  const file = input?.files?.[0];
  if (!file) return;

  // Проверка размера (макс 2MB)
  if (file.size > 2 * 1024 * 1024) {
    alert('Файл слишком большой. Максимальный размер: 2 МБ');
    return;
  }

  // Проверка типа
  if (!file.type.startsWith('image/')) {
    alert('Пожалуйста, выберите изображение');
    return;
  }

  try {
    const dataUrl = await readFileAsDataUrl(file);
    form.photo = await cropDataUrlTo3x4(dataUrl);
  } catch (error) {
    console.error(error);
    alert('Не удалось обработать изображение');
  } finally {
    if (input) input.value = '';
  }
}

function removePhoto() {
  form.photo = '';
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Ошибка чтения файла'));
    reader.readAsDataURL(file);
  });
}

function cropDataUrlTo3x4(dataUrl) {
  return new Promise((resolve, reject) => {
    if (typeof dataUrl !== 'string') {
      reject(new Error('Некорректные данные изображения'));
      return;
    }

    const img = new Image();
    img.onload = () => {
      const targetAspect = 3 / 4;
      const currentAspect = img.width / img.height;
      const cropWidth = currentAspect > targetAspect ? img.height * targetAspect : img.width;
      const cropHeight = currentAspect > targetAspect ? img.height : img.width / targetAspect;
      const sx = (img.width - cropWidth) / 2;
      const sy = (img.height - cropHeight) / 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(cropWidth);
      canvas.height = Math.round(cropHeight);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Не удалось создать холст'));
        return;
      }
      ctx.drawImage(img, sx, sy, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = () => reject(new Error('Ошибка загрузки изображения'));
    img.src = dataUrl;
  });
}

async function openCamera() {
  cameraError.value = '';
  if (!navigator.mediaDevices?.getUserMedia) {
    cameraError.value = 'Камера недоступна в этом браузере.';
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
    cameraStream = stream;
    cameraActive.value = true;
    await nextTick();
    if (cameraVideo.value) {
      cameraVideo.value.srcObject = stream;
      if (cameraVideo.value.play) {
        await cameraVideo.value.play();
      }
    }
  } catch (error) {
    console.error(error);
    cameraError.value = 'Не удалось получить доступ к камере. Проверьте разрешения.';
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }
  if (cameraVideo.value) {
    cameraVideo.value.srcObject = null;
  }
}

function closeCamera() {
  stopCamera();
  cameraActive.value = false;
}

async function capturePhoto() {
  const video = cameraVideo.value;
  if (!video) return;
  if (!video.videoWidth || !video.videoHeight) {
    await new Promise((resolve) => {
      const onReady = () => {
        video.removeEventListener('loadedmetadata', onReady);
        resolve();
      };
      video.addEventListener('loadedmetadata', onReady, { once: true });
      setTimeout(resolve, 500);
    });
  }
  const width = video.videoWidth || 720;
  const height = video.videoHeight || 960;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  // Flip to match real-world orientation (counter mirror).
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  try {
    form.photo = await cropDataUrlTo3x4(dataUrl);
    closeCamera();
  } catch (error) {
    console.error(error);
    cameraError.value = 'Не удалось обработать фото с камеры.';
  }
}

onUnmounted(() => {
  stopCamera();
});
</script>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.photo-upload {
  grid-column: span 2;
}

.photo-upload input[type="file"] {
  padding: 0.5rem;
  border: 1px dashed #cbd5e1;
  border-radius: 6px;
  cursor: pointer;
}

.photo-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.camera-button {
  border: 1px solid #d1d5db;
  background: #f9fafb;
  color: #1f2937;
  border-radius: 999px;
  padding: 0.5rem 1rem;
  font-weight: 600;
  cursor: pointer;
}

.camera-button:hover {
  background: #f3f4f6;
}

.camera-box {
  margin-top: 0.75rem;
  padding: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
}

.camera-view {
  position: relative;
  width: 200px;
  max-width: 100%;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 8px;
  background: #111827;
}

.camera-view video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1);
}

.camera-frame {
  position: absolute;
  inset: 8px;
  border: 2px dashed rgba(255, 255, 255, 0.9);
  border-radius: 6px;
  box-shadow: inset 0 0 0 9999px rgba(0, 0, 0, 0.15);
}

.camera-actions {
  margin-top: 0.5rem;
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.camera-action {
  border: 1px solid #d1d5db;
  background: #fff;
  color: #1f2937;
  border-radius: 999px;
  padding: 0.45rem 0.9rem;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.85rem;
}

.camera-action.primary {
  border: none;
  color: #fff;
  background: linear-gradient(120deg, #2563eb, #1d4ed8);
}

.camera-error {
  margin-top: 0.5rem;
  color: #b91c1c;
  font-size: 0.85rem;
}

.photo-preview {
  position: relative;
  display: inline-block;
  margin-top: 0.5rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  width: 120px;
  height: 160px;
}

.photo-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-photo {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-photo:hover {
  background: rgba(220, 38, 38, 1);
}

.form-section h3 {
  margin: 0 0 0.75rem;
  font-size: 1.05rem;
  color: #111827;
}

.fields {
  display: grid;
  gap: 1rem;
}

.fields.two-columns {
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

label {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  font-size: 0.9rem;
  color: #374151;
}

input,
textarea,
select {
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 0.65rem 0.75rem;
  font-size: 0.95rem;
  transition: border-color 0.2s, box-shadow 0.2s;
  font-family: inherit;
}

input:focus,
textarea:focus,
select:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

select:disabled {
  background-color: #f3f4f6;
  cursor: not-allowed;
  opacity: 0.6;
}

.radio-group {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  flex-direction: row;
}

.radio-label input[type="radio"] {
  width: auto;
  margin: 0;
  cursor: pointer;
}

.actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}

.actions button {
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  border: none;
  font-weight: 600;
  cursor: pointer;
}

.actions .ghost {
  background: transparent;
  border: 1px solid #d1d5db;
  color: #374151;
}

.actions .primary {
  background: linear-gradient(120deg, #2563eb, #1d4ed8);
  color: #fff;
}

@media (max-width: 640px) {
  .actions {
    flex-direction: column;
  }

  .actions button {
    width: 100%;
  }
}
</style>


