import $api from '../api';

const requestData = (request) => request.then((response) => response.data);

export const getTests = (params) => requestData($api.get('/test', { params }));
export const getTest = (id) => requestData($api.get(`/test/${id}`));
export const createTest = (data) => requestData($api.post('/test', data));
export const updateTest = (id, data) => requestData($api.put(`/test/${id}`, data));
export const deleteTest = (id) => requestData($api.delete(`/test/${id}`));
export const getTestResults = (id) => requestData($api.get(`/test/${id}/results`));
export const getTestAttempt = (attemptId) => requestData($api.get(`/test/attempt/${attemptId}`));
export const deleteTestAttempt = (attemptId) => requestData($api.delete(`/test/attempt/${attemptId}`));

export const getPublicTest = (code) => requestData($api.get(`/test/public/${code}`));
// Har bir urinish uni boshlagan qurilmaga bog'langan: `attempt_token` start javobida keladi,
// davom ettirish, javob saqlash va yakunlashda qaytarib yuboriladi (TZ 2.4).
export const startPublicAttempt = (code, studentId, attemptToken) =>
    requestData($api.post(`/test/public/${code}/start`, {
        student_id: studentId,
        ...(attemptToken && { attempt_token: attemptToken }),
    }));
export const savePublicAnswer = (attemptId, answer, attemptToken) =>
    requestData($api.post(`/test/public/attempt/${attemptId}/answer`, { ...answer, attempt_token: attemptToken }));
export const finishPublicAttempt = (attemptId, answers, attemptToken) =>
    requestData($api.post(`/test/public/attempt/${attemptId}/finish`, {
        attempt_token: attemptToken,
        ...(answers?.length && { answers }),
    }));

/* ── Testni Excel'dan yuklash (TZ 3) ── */
const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };
// GET /test/import/template → test-shablon.xlsx (blob, fayl nomi Content-Disposition da)
export const downloadTestTemplate = () => $api.get('/test/import/template', { responseType: 'blob' });
// POST /test/import/preview (file) → { valid, questions_count, questions[], errors[] }
export const previewTestImport = (file) => {
    const form = new FormData();
    form.append('file', file);
    return requestData($api.post('/test/import/preview', form, multipart));
};
// POST /test/import (file, group_id, subject_id?, title, description?, duration_minutes?, is_active?) → { data: { id, code }, questions_count }
export const importTestFromExcel = ({ file, ...fields }) => {
    const form = new FormData();
    form.append('file', file);
    Object.entries(fields).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') form.append(key, String(value));
    });
    return requestData($api.post('/test/import', form, multipart));
};
