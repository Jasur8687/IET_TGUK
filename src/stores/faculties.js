import { defineStore } from 'pinia';
import { ref } from 'vue';

const STORAGE_KEY = 'faculties_data';

const loadFacultiesFromStorage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (e) {
    console.error('Ошибка при чтении localStorage:', e);
    localStorage.removeItem(STORAGE_KEY);
  }
  return [];
};

const saveFacultiesToStorage = (faculties) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(faculties));
  } catch (e) {
    console.error('Ошибка при сохранении в localStorage:', e);
  }
};

export const useFacultiesStore = defineStore('faculties', () => {
  const faculties = ref(loadFacultiesFromStorage());
  const selectedFacultyId = ref(null);

  // Load from server on init
  const loadFromServer = async () => {
    try {
      const response = await fetch('/api/faculties');
      if (response.ok) {
        const data = await response.json();
        faculties.value = data;
        saveFacultiesToStorage(data);
      }
    } catch (error) {
      console.error('Error loading faculties from server:', error);
    }
  };

  const getFaculties = () => faculties.value;
  const getFacultyById = (id) => faculties.value.find((f) => f.id === id);
  const getSpecialtiesByFacultyId = (facultyId) => {
    const f = getFacultyById(facultyId);
    return f ? f.specialties : [];
  };

  const addFaculty = async (data) => {
    try {
      const response = await fetch('/api/faculties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (response.ok) {
        const newFaculty = await response.json();
        faculties.value.push(newFaculty);
        saveFacultiesToStorage(faculties.value);
        return newFaculty;
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
    } catch (error) {
      console.error('Error adding faculty:', error);
      throw error;
    }
  };

  const updateFaculty = async (id, data) => {
    try {
      const response = await fetch(`/api/faculties/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (response.ok) {
        const updatedFaculty = await response.json();
        const index = faculties.value.findIndex(f => f.id === id);
        if (index !== -1) {
          faculties.value[index] = updatedFaculty;
          saveFacultiesToStorage(faculties.value);
        }
        return updatedFaculty;
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
    } catch (error) {
      console.error('Error updating faculty:', error);
      throw error;
    }
  };

  const deleteFaculty = async (id) => {
    try {
      const response = await fetch(`/api/faculties/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        faculties.value = faculties.value.filter(f => f.id !== id);
        saveFacultiesToStorage(faculties.value);
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
    } catch (error) {
      console.error('Error deleting faculty:', error);
      throw error;
    }
  };

  const addSpecialty = async (facultyId, data) => {
    try {
      const body = { ...data, id: data.id || data.code };
      const response = await fetch(`/api/faculties/${facultyId}/specialties`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (response.ok) {
        const newSpecialty = await response.json();
        const faculty = getFacultyById(facultyId);
        if (faculty) {
          faculty.specialties.push(newSpecialty);
          saveFacultiesToStorage(faculties.value);
        }
        return newSpecialty;
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
    } catch (error) {
      console.error('Error adding specialty:', error);
      throw error;
    }
  };

  const updateSpecialty = async (facultyId, specialtyId, data) => {
    try {
      const response = await fetch(`/api/faculties/${facultyId}/specialties/${specialtyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (response.ok) {
        const updatedSpecialty = await response.json();
        const faculty = getFacultyById(facultyId);
        if (faculty) {
          const index = faculty.specialties.findIndex(s => s.id === specialtyId);
          if (index !== -1) {
            faculty.specialties[index] = updatedSpecialty;
            saveFacultiesToStorage(faculties.value);
          }
        }
        return updatedSpecialty;
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
    } catch (error) {
      console.error('Error updating specialty:', error);
      throw error;
    }
  };

  const deleteSpecialty = async (facultyId, specialtyId) => {
    try {
      const response = await fetch(`/api/faculties/${facultyId}/specialties/${specialtyId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        const faculty = getFacultyById(facultyId);
        if (faculty) {
          faculty.specialties = faculty.specialties.filter(s => s.id !== specialtyId);
          saveFacultiesToStorage(faculties.value);
        }
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
    } catch (error) {
      console.error('Error deleting specialty:', error);
      throw error;
    }
  };

  const exportData = () => {
    return faculties.value;
  };

  const importData = async (data) => {
    try {
      const response = await fetch('/api/faculties/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data })
      });
      if (response.ok) {
        faculties.value = data;
        saveFacultiesToStorage(data);
        return true;
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
    } catch (error) {
      console.error('Error importing data:', error);
      throw error;
    }
  };

  const resetToDefault = async () => {
    try {
      const response = await fetch('/api/faculties/reset', {
        method: 'POST'
      });
      if (response.ok) {
        await loadFromServer();
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
    } catch (error) {
      console.error('Error resetting to default:', error);
      throw error;
    }
  };

  // Load data on store creation
  loadFromServer();

  return {
    faculties,
    selectedFacultyId,
    getFaculties,
    getFacultyById,
    getSpecialtiesByFacultyId,
    addFaculty,
    updateFaculty,
    deleteFaculty,
    addSpecialty,
    updateSpecialty,
    deleteSpecialty,
    exportData,
    importData,
    resetToDefault,
    loadFromServer
  };
});
