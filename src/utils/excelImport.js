import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import { FACULTIES } from '../data/faculties';

export async function importApplicationsFromExcel(file) {
  try {
    const buffer = await readFileAsArrayBuffer(file);
    if (isZipFile(file)) {
      const { workbook, photoMap } = await readZipWorkbook(buffer);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet);
      return parseApplications(jsonData, photoMap);
    }

    const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(firstSheet);
    return parseApplications(jsonData);
  } catch (error) {
    throw new Error('Ошибка при чтении Excel файла: ' + error.message);
  }
}

/**
 * Импорт военных учетов из Excel файла
 * 
 * Ожидаемые колонки:
 * Фамилия | Имя | Отчество | Дата рождения | Место рождения | Национальность | Адрес | Телефон | 
 * Организация | Образование | Учебное заведение | Год окончания | Специальность | Номер диплома
 */
export async function importMilitaryRecordsFromExcel(file) {
  try {
    const buffer = await readFileAsArrayBuffer(file);
    if (isZipFile(file)) {
      const { workbook, photoMap } = await readZipWorkbook(buffer);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet);
      return parseMilitaryRecords(jsonData, photoMap);
    }

    const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(firstSheet);
    return parseMilitaryRecords(jsonData);
  } catch (error) {
    throw new Error('Ошибка при чтении Excel файла: ' + error.message);
  }
}

/**
 * Экспорт заявок в Excel файл
 */
export function exportApplicationsToExcel(applications, filename = 'Заявки') {
  const { data, photoFiles } = buildApplicationsExport(applications);
  const workbook = buildWorkbookFromData(data, 'Заявки');
  const dateTag = new Date().toISOString().split('T')[0];
  const xlsxName = `${filename}_${dateTag}.xlsx`;

  if (!photoFiles.length) {
    XLSX.writeFile(workbook, xlsxName);
    return;
  }

  const xlsxBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const zip = new JSZip();
  zip.file(xlsxName, xlsxBuffer);
  photoFiles.forEach((photo) => {
    zip.file(photo.path, photo.base64, { base64: true });
  });
  zip.generateAsync({ type: 'blob' }).then((blob) => {
    downloadBlob(blob, `${filename}_${dateTag}.zip`);
  });
}

/**
 * Экспорт военных учетов в Excel файл
 */
export function exportMilitaryRecordsToExcel(records, filename = 'Военный_учет') {
  const { data, photoFiles } = buildMilitaryExport(records);
  const workbook = buildWorkbookFromData(data, 'Военный учет');
  const dateTag = new Date().toISOString().split('T')[0];
  const xlsxName = `${filename}_${dateTag}.xlsx`;

  if (!photoFiles.length) {
    XLSX.writeFile(workbook, xlsxName);
    return;
  }

  const xlsxBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const zip = new JSZip();
  zip.file(xlsxName, xlsxBuffer);
  photoFiles.forEach((photo) => {
    zip.file(photo.path, photo.base64, { base64: true });
  });
  zip.generateAsync({ type: 'blob' }).then((blob) => {
    downloadBlob(blob, `${filename}_${dateTag}.zip`);
  });
}

/**
 * Преобразование даты из Excel формата
 */
function formatExcelDate(excelDate) {
  if (!excelDate) return '';
  
  // Если уже строка в формате даты
  if (typeof excelDate === 'string') {
    return excelDate;
  }
  
  // Если это число (Excel serial date)
  if (typeof excelDate === 'number') {
    const date = XLSX.SSF.parse_date_code(excelDate);
    return `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
  }
  
  return '';
}

/**
 * Создание шаблона Excel для заявок
 */
export function createApplicationTemplate(applications = []) {
  const first = applications?.[0] || {};
  const template = [
    {
      'Фото': normalizePhotoForExport(first.photo),
      'Фамилия': first.lastName || '',
      'Имя': first.firstName || '',
      'Отчество': first.middleName || '',
      'Дата рождения': first.birthDate || '',
      'Пол': first.gender || '',
      'Место рождения': first.birthPlace || '',
      'Адрес': first.address || '',
      'Название школы': first.schoolName || '',
      'Номер школы': first.schoolNumber || '',
      'Год выпуска': first.graduationYear || '',
      'Форма обучения': first.studyForm || '',
      'Факультет': first.facultyName || '',
      'Специальность': first.specialty || '',
      'Группа ихтисосов': first.specialtyGroup || '',
      'Язык обучения': first.language || '',
      'Общежитие': first.dormitoryNeed || '',
      'Соц. статус': first.socialStatus || '',
      'Отец ФИО': first.fatherName || '',
      'Отец работа': first.fatherJob || '',
      'Отец телефон': first.fatherPhone || '',
      'Мать ФИО': first.motherName || '',
      'Мать работа': first.motherJob || '',
      'Мать телефон': first.motherPhone || '',
      'Телефон для связи': first.contactPhone || '',
      'Доп. информация': first.extraInfo || '',
      'Номер заявления': first.applicationNumber || '',
      'Дата заявления': first.applicationDate || '',
      'Ознакомлен с правилами': first.rulesAcknowledged || '',
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(template);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Шаблон');

  XLSX.writeFile(workbook, 'Шаблон_заявки.xlsx');
}

/**
 * Создание шаблона Excel для военных учетов
 */
export function createMilitaryRecordTemplate(records = []) {
  const first = records?.[0] || {};
  const template = [
    {
      'Фото': normalizePhotoForExport(first.photo),
      'Фамилия': first.lastName || '',
      'Имя': first.firstName || '',
      'Отчество': first.middleName || '',
      'Дата рождения': first.birthDate || '',
      'Место рождения': first.birthPlace || '',
      'Национальность': first.nationality || '',
      'Адрес': first.address || '',
      'Телефон': first.phone || '',
      'Организация': first.organization || '',
      'Алфавитный номер': first.alphabetNumber || '',
      'Номер карточки': first.personalCardNumber || '',
      'Член профсоюза': first.unionMember || '',
      'Образование': first.educationType || '',
      'Учебное заведение': first.educationInstitution || '',
      'Год окончания': first.graduationYear || '',
      'Форма обучения': first.studyForm || '',
      'Специальность': first.diplomaSpecialty || '',
      'Номер диплома': first.diplomaNumber || '',
      'Семейное положение': first.maritalStatus || '',
      'Член семьи 1': first.familyMember1 || '',
      'Член семьи 2': first.familyMember2 || '',
      'Член семьи 3': first.familyMember3 || '',
      'Член семьи 4': first.familyMember4 || '',
      'Паспорт': first.passportSeries || '',
      'Группа учета': first.militaryGroup || '',
      'Военная специальность': first.militarySpecialty || '',
      'Воинская часть': first.militaryUnit || '',
      'Военный номер': first.militaryNumber || '',
      'Звание': first.militaryRank || '',
      'Годность': first.militarySuitability || '',
      'Военкомат': first.militaryCommissariat || '',
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(template);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Шаблон');

  XLSX.writeFile(workbook, 'Шаблон_военный_учет.xlsx');
}

function findSpecialtyId(value) {
  if (!value) return '';
  const text = String(value).trim();
  const codeMatch = text.match(/\d-\d{6,}(?:-\d{2})?/);
  const code = codeMatch ? codeMatch[0] : '';
  if (!code) return '';
  for (const faculty of FACULTIES) {
    const found = faculty.specialties.find((s) => s.id === code || s.code === code);
    if (found) return found.id;
  }
  return '';
}

function findFacultyId(facultyName, specialtyId) {
  if (specialtyId) {
    for (const faculty of FACULTIES) {
      if (faculty.specialties.some((s) => s.id === specialtyId)) return faculty.id;
    }
  }
  if (!facultyName) return '';
  const name = String(facultyName).toLowerCase().trim();
  const byName = FACULTIES.find((f) => f.name.toLowerCase() === name || (f.nameRu || '').toLowerCase() === name);
  return byName?.id || '';
}

function findSpecialtyGroup(specialtyId, rawGroup) {
  if (specialtyId) {
    for (const faculty of FACULTIES) {
      const spec = faculty.specialties.find((s) => s.id === specialtyId);
      if (spec?.group) return String(spec.group);
    }
  }
  if (rawGroup) {
    const match = String(rawGroup).match(/\d+/);
    return match ? match[0] : '';
  }
  return '';
}

function getFacultyNameById(facultyId) {
  if (!facultyId) return '';
  const faculty = FACULTIES.find((f) => f.id === facultyId);
  return faculty?.name || '';
}

function normalizePhotoForExport(photo) {
  if (!photo) return '';
  const value = String(photo);
  // Excel cell limit is ~32k chars; keep some buffer.
  if (value.length > 30000) return '[photo too large]';
  return value;
}

function normalizePhotoForImport(photo) {
  if (!photo) return '';
  const value = String(photo).trim();
  if (!value) return '';
  if (value === '[photo too large]') return '';
  if (value.startsWith('data:image/')) return value;
  if (value.startsWith('http://') || value.startsWith('https://')) return value;
  return '';
}

function parseApplications(rows, photoMap = {}) {
  return rows.map((row) => {
    const facultyName = row['Факультет'] || row['Факултет'] || row['Faculty'] || '';
    const specialtyText = row['Специальность'] || row['Ихтисос'] || row['Specialty'] || '';
    const specialtyId = findSpecialtyId(specialtyText);
    const facultyId = findFacultyId(facultyName, specialtyId);
    const specialtyGroup = findSpecialtyGroup(specialtyId, row['Группа ихтисосов'] || row['Гуруҳи ихтисос'] || '');
    const photoValue = row['Фото'] || row['Photo'] || '';

    const fallbackName = [row['Фамилия'] || row['Насаб'], row['Имя'] || row['Ном'], row['Отчество'] || row['Номи падар']]
      .filter(Boolean)
      .join(' ')
      .trim();
    const resolvedFacultyName = facultyName || getFacultyNameById(facultyId);
    const contactPhone = String(row['Телефон для связи'] || row['Телефон'] || row['Телефон №'] || '');

    return {
      fullName: fallbackName,
      photo: resolvePhoto(photoValue, photoMap),
      lastName: row['Фамилия'] || row['Насаб'] || '',
      firstName: row['Имя'] || row['Ном'] || '',
      middleName: row['Отчество'] || row['Номи падар'] || '',
      birthDate: formatExcelDate(row['Дата рождения'] || row['Санаи таваллуд']),
      gender: row['Пол'] || row['Ҷинс'] || '',
      birthPlace: row['Место рождения'] || row['Ҷои таваллуд'] || '',
      address: row['Адрес'] || row['Суроға'] || '',
      schoolName: row['Название школы'] || row['Номи муассиса'] || row['Школа'] || '',
      schoolNumber: row['Номер школы'] || row['№ школы'] || row['№'] || '',
      graduationYear: row['Год выпуска'] || row['Соли хатм'] || '',
      studyForm: row['Форма обучения'] || row['Шакли таҳсил'] || row['Шакли тахсил'] || '',
      facultyName: resolvedFacultyName,
      facultyId,
      specialtyId,
      specialty: specialtyText,
      specialtyGroup,
      language: row['Язык обучения'] || row['Забони таҳсил'] || '',
      dormitoryNeed: row['Общежитие'] || row['Хобгоҳ'] || '',
      socialStatus: row['Соц. статус'] || row['Мансубияти иҷтимоӣ'] || '',
      fatherName: row['Отец ФИО'] || row['Падар ФИО'] || '',
      fatherJob: row['Отец работа'] || row['Падар кор'] || '',
      fatherPhone: row['Отец телефон'] || row['Падар телефон'] || '',
      motherName: row['Мать ФИО'] || row['Модар ФИО'] || '',
      motherJob: row['Мать работа'] || row['Модар кор'] || '',
      motherPhone: row['Мать телефон'] || row['Модар телефон'] || '',
      contactPhone,
      extraInfo: row['Доп. информация'] || row['Маълумоти иловагӣ'] || '',
      applicationNumber: row['Номер заявления'] || row['№ заявления'] || '',
      applicationDate: row['Дата заявления'] || row['Санаи ариза'] || '',
      rulesAcknowledged: row['Ознакомлен с правилами'] || row['Шинос шуд'] || '',
    };
  });
}

function parseMilitaryRecords(rows, photoMap = {}) {
  return rows.map((row) => ({
    photo: resolvePhoto(row['Фото'] || row['Photo'] || '', photoMap),
    lastName: row['Фамилия'] || row['Насаб'] || '',
    firstName: row['Имя'] || row['Ном'] || '',
    middleName: row['Отчество'] || row['Номи падар'] || '',
    birthDate: formatExcelDate(row['Дата рождения'] || row['Санаи таваллуд']),
    birthPlace: row['Место рождения'] || row['Ҷои таваллуд'] || '',
    nationality: row['Национальность'] || row['Миллат'] || '',
    address: row['Адрес'] || row['Суроға'] || '',
    phone: String(row['Телефон'] || ''),
    organization: row['Организация'] || row['Ташкилот'] || '',
    alphabetNumber: row['Алфавитный номер'] || row['Рақами алфавит'] || '',
    personalCardNumber: row['Номер карточки'] || row['Рақами барака'] || '',
    unionMember: row['Член профсоюза'] || row['Аъзои иттифоқ'] || '',
    educationType: row['Образование'] || row['Маълумот'] || '',
    educationInstitution: row['Учебное заведение'] || row['Муассисаи таҳсил'] || '',
    graduationYear: row['Год окончания'] || row['Соли тамом'] || '',
    studyForm: row['Форма обучения'] || row['Намуди таҳсил'] || '',
    diplomaSpecialty: row['Специальность'] || row['Ихтисос'] || '',
    diplomaNumber: row['Номер диплома'] || row['Рақами диплом'] || '',
    diplomaDay: '',
    diplomaMonth: '',
    diplomaYear: '',
    maritalStatus: row['Семейное положение'] || row['Аҳволи оилавӣ'] || '',
    familyMember1: row['Член семьи 1'] || '',
    familyMember2: row['Член семьи 2'] || '',
    familyMember3: row['Член семьи 3'] || '',
    familyMember4: row['Член семьи 4'] || '',
    passportSeries: row['Паспорт'] || row['Шиносномa'] || '',
    militaryGroup: row['Группа учета'] || row['Гурӯҳи қайд'] || '',
    militarySpecialty: row['Военная специальность'] || row['Ихтисоси ҳарбӣ'] || '',
    militaryUnit: row['Воинская часть'] || row['Қисми ҳарбӣ'] || '',
    militaryNumber: row['Военный номер'] || row['Рақами ҳарбӣ'] || '',
    militaryRank: row['Звание'] || row['Дараҷа'] || '',
    militarySuitability: row['Годность'] || row['Мунособият'] || '',
    militaryCommissariat: row['Военкомат'] || row['Комиссариати ҳарбӣ'] || '',
  }));
}

function resolvePhoto(value, photoMap) {
  if (!value) return '';
  const key = String(value).trim();
  if (photoMap && photoMap[key]) return photoMap[key];
  return normalizePhotoForImport(key);
}

function buildApplicationsExport(applications) {
  const photoFiles = [];
  const data = applications.map((app, index) => {
    const photoInfo = extractPhotoFile(app.photo, `photos/app_${index + 1}`);
    if (photoInfo) photoFiles.push(photoInfo);
    return {
      'Фото': photoInfo ? photoInfo.path : normalizePhotoForExport(app.photo),
      'Фамилия': app.lastName,
      'Имя': app.firstName,
      'Отчество': app.middleName,
      'Дата рождения': app.birthDate,
      'Пол': app.gender,
      'Место рождения': app.birthPlace,
      'Адрес': app.address,
      'Название школы': app.schoolName,
      'Номер школы': app.schoolNumber,
      'Год выпуска': app.graduationYear,
      'Форма обучения': app.studyForm,
      'Факультет': app.facultyName || app.facultyId || '',
      'Специальность': app.specialty,
      'Группа ихтисосов': app.specialtyGroup,
      'Язык обучения': app.language,
      'Общежитие': app.dormitoryNeed,
      'Соц. статус': app.socialStatus,
      'Отец ФИО': app.fatherName,
      'Отец работа': app.fatherJob,
      'Отец телефон': app.fatherPhone,
      'Мать ФИО': app.motherName,
      'Мать работа': app.motherJob,
      'Мать телефон': app.motherPhone,
      'Телефон для связи': app.contactPhone,
      'Доп. информация': app.extraInfo,
      'Номер заявления': app.applicationNumber,
      'Дата заявления': app.applicationDate,
      'Ознакомлен с правилами': app.rulesAcknowledged,
      'Дата создания': app.createdAt ? new Date(app.createdAt).toLocaleDateString('ru-RU') : '',
    };
  });

  return { data, photoFiles };
}

function buildMilitaryExport(records) {
  const photoFiles = [];
  const data = records.map((rec, index) => {
    const photoInfo = extractPhotoFile(rec.photo, `photos/mil_${index + 1}`);
    if (photoInfo) photoFiles.push(photoInfo);
    return {
      'Фото': photoInfo ? photoInfo.path : normalizePhotoForExport(rec.photo),
      'Фамилия': rec.lastName,
      'Имя': rec.firstName,
      'Отчество': rec.middleName,
      'Дата рождения': rec.birthDate,
      'Место рождения': rec.birthPlace,
      'Национальность': rec.nationality,
      'Адрес': rec.address,
      'Телефон': rec.phone,
      'Организация': rec.organization,
      'Алфавитный номер': rec.alphabetNumber,
      'Номер карточки': rec.personalCardNumber,
      'Член профсоюза': rec.unionMember,
      'Образование': rec.educationType,
      'Учебное заведение': rec.educationInstitution,
      'Год окончания': rec.graduationYear,
      'Форма обучения': rec.studyForm,
      'Специальность': rec.diplomaSpecialty,
      'Номер диплома': rec.diplomaNumber,
      'Семейное положение': rec.maritalStatus,
      'Член семьи 1': rec.familyMember1,
      'Член семьи 2': rec.familyMember2,
      'Член семьи 3': rec.familyMember3,
      'Член семьи 4': rec.familyMember4,
      'Паспорт': rec.passportSeries,
      'Группа учета': rec.militaryGroup,
      'Военная специальность': rec.militarySpecialty,
      'Воинская часть': rec.militaryUnit,
      'Военный номер': rec.militaryNumber,
      'Звание': rec.militaryRank,
      'Годность': rec.militarySuitability,
      'Военкомат': rec.militaryCommissariat,
      'Дата создания': rec.createdAt ? new Date(rec.createdAt).toLocaleDateString('ru-RU') : '',
    };
  });

  return { data, photoFiles };
}

function extractPhotoFile(photo, baseName) {
  if (!photo) return null;
  const value = String(photo).trim();
  if (!value.startsWith('data:image/')) return null;
  const parsed = parseDataUrl(value);
  if (!parsed) return null;
  return {
    path: `${baseName}.${parsed.ext}`,
    base64: parsed.base64,
  };
}

function parseDataUrl(value) {
  const match = value.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  const mime = match[1];
  const base64 = match[2];
  const ext = mimeToExt(mime);
  return { mime, base64, ext };
}

function mimeToExt(mime) {
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  return 'jpg';
}

function buildWorkbookFromData(data, sheetName) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  const maxWidth = sheetName === 'Военный учет' ? 30 : 50;
  const cols = Object.keys(data[0] || {}).map(() => ({ wch: maxWidth }));
  worksheet['!cols'] = cols;
  return workbook;
}

function isZipFile(file) {
  return file && file.name && file.name.toLowerCase().endsWith('.zip');
}

function readFileAsArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Ошибка при чтении файла'));
    reader.readAsArrayBuffer(file);
  });
}

async function readZipWorkbook(buffer) {
  const zip = await JSZip.loadAsync(buffer);
  const xlsxEntry = Object.values(zip.files).find((f) => f.name.toLowerCase().endsWith('.xlsx'));
  if (!xlsxEntry) throw new Error('В архиве нет файла .xlsx');
  const xlsxBuffer = await xlsxEntry.async('arraybuffer');
  const workbook = XLSX.read(new Uint8Array(xlsxBuffer), { type: 'array' });
  const photoMap = {};
  const photoEntries = Object.values(zip.files).filter((f) => !f.dir && f.name.startsWith('photos/'));
  for (const entry of photoEntries) {
    const base64 = await entry.async('base64');
    const ext = entry.name.split('.').pop()?.toLowerCase() || 'jpg';
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    photoMap[entry.name] = `data:${mime};base64,${base64}`;
  }
  return { workbook, photoMap };
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
