import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1`
  : '/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 300_000, // 5 minutes for large AI calls
});

import Cookies from 'js-cookie';

api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export async function importCsv(file, onUploadProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (event) => {
      if (event.total && onUploadProgress) {
        const percent = Math.round((event.loaded * 100) / event.total);
        onUploadProgress(percent);
      }
    },
  });

  return response.data;
}

export async function previewCsv(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/import/preview', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return response.data;
}

export function getErrorMessage(err) {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (data?.error) return data.error;
    if (err.code === 'ECONNABORTED') return 'Request timed out. The file may be too large or AI processing took too long.';
    if (err.code === 'ERR_NETWORK') return 'Cannot connect to the server. Please ensure the backend is running.';
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred';
}

export default api;
