import { defineStore } from 'pinia';
import { applicationsApi } from '../services/apiClient';

const BASE_FIELDS = {
  fullName: '',
  lastName: '',
  firstName: '',
  middleName: '',
  photo: '',
  address: '',
  applicantPhone: '',
  schoolName: '',
  schoolNumber: '',
  graduationYear: '',
  studyForm: '',
  language: '',
  specialty: '',
  specialtyId: '',
  specialtyGroup: '',
  facultyName: '',
  facultyId: '',
  examSubjects: '',
  examCertificateStatus: '',
  examLocation: '',
  examResult: '',
  note: '',
  birthDate: '',
  birthPlace: '',
  gender: '',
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
  status: 'новый',
  history: [],
};

const createSample = (overrides) => ({
  ...BASE_FIELDS,
  ...overrides,
});

const SAMPLE_STUDENTS = [];

export const useStudentsStore = defineStore('students', {
  state: () => ({
    students: [],
    sampleStudents: [...SAMPLE_STUDENTS], // Сохраняем примеры отдельно
    loading: false,
    error: null,
    initialized: false,
  }),
  getters: {
    total: (state) => state.students.length,
    allStudents: (state) => {
      // Показываем реальные записи первыми, затем примеры; сортируем по createdAt (новые сверху)
      const combined = [...state.students, ...state.sampleStudents];
      return combined.sort((a, b) => {
        const ta = a && a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b && b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tb - ta;
      });
    },
  },
  actions: {
    // Инициализация и загрузка из MySQL
    async init() {
      if (this.initialized) return;
      
      try {
        await this.loadFromMySQL();
        this.initialized = true;
        console.log('✅ Store initialized with', this.students.length, 'records from MySQL');
      } catch (error) {
        console.error('❌ Error initializing store:', error);
        console.error('💡 Убедитесь что сервер запущен: npm start в папке server/');
        this.error = error.message;
      }
    },

    // Загрузить данные из API
    async loadFromMySQL() {
      try {
        this.loading = true;
        const applications = await applicationsApi.getAll();
        // Данные уже в camelCase из JSON API
        this.students = applications;
        console.log('📊 Loaded from API:', this.students.length, 'records');
      } catch (error) {
        console.error('Error loading from API:', error);
        this.error = error.message;
        this.students = [];
      } finally {
        this.loading = false;
      }
    },

    // Добавить заявку (в MySQL)
    async addStudent(payload) {
      try {
        const result = await applicationsApi.create(payload);
        await this.loadFromMySQL(); // Перезагрузить данные
        console.log('✅ Student added with ID:', result.id);
        return { ...payload, id: result.id };
      } catch (error) {
        console.error('❌ Error adding student:', error);
        throw error;
      }
    },

    // Обновить заявку (в MySQL)
    async updateStudent(id, payload) {
      try {
        await applicationsApi.update(id, payload);
        await this.loadFromMySQL(); // Перезагрузить данные
        console.log('✅ Student updated:', id);
        return true;
      } catch (error) {
        console.error('❌ Error updating student:', error);
        throw error;
      }
    },

    // Удалить заявку (из MySQL)
    async deleteStudent(id) {
      try {
        await applicationsApi.delete(id);
        await this.loadFromMySQL(); // Перезагрузить данные
        console.log('✅ Student deleted:', id);
        return true;
      } catch (error) {
        console.error('❌ Error deleting student:', error);
        throw error;
      }
    },

    // Получить историю изменений
    getHistory(id) {
      const s = this.allStudents.find((s) => s.id === id);
      return s ? (s.history || []) : [];
    },

    // Совместимость со старым API
    async loadApplications() {
      return await this.loadFromMySQL();
    },

    async loadStats() {
      // Возвращаем локальную статистику
      const now = new Date();
      const thisYear = now.getFullYear();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const stats = {
        total: this.allStudents.length,
        thisYear: 0,
        last30Days: 0,
        last7Days: 0,
        byFaculty: {},
        byStatus: {}
      };

      this.allStudents.forEach(s => {
        const faculty = s.facultyName || 'Не указан';
        stats.byFaculty[faculty] = (stats.byFaculty[faculty] || 0) + 1;

        const appDate = s.createdAt ? new Date(s.createdAt) : new Date();
        if (appDate.getFullYear() === thisYear) stats.thisYear++;
        if (appDate >= thirtyDaysAgo) stats.last30Days++;
        if (appDate >= sevenDaysAgo) stats.last7Days++;
      });

      return Promise.resolve(stats);
    },
  },
});


