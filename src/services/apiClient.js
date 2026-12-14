import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
export const IS_MOCK_MODE = !API_BASE_URL || import.meta.env.VITE_USE_MOCK_DATA === 'true';

/**
 * Shared Axios HTTP client configured for backend REST / n8n gateway endpoints.
 * Authentication and authorization tokens are handled via secure session headers;
 * no n8n workflow secrets or database credentials are stored in frontend code.
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('taskora_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const normalized = normalizeApiError(error);
    if (normalized.status === 401) {
      sessionStorage.removeItem('taskora_access_token');
      window.dispatchEvent(new CustomEvent('taskora:unauthorized'));
    }
    return Promise.reject(normalized);
  }
);

export function normalizeApiError(error) {
  if (!error) {
    return { success: false, status: 500, code: 'UNKNOWN_ERROR', message: 'An unexpected error occurred.' };
  }
  if (error.response) {
    return {
      success: false,
      status: error.response.status,
      code: error.response.data?.code || 'API_ERROR',
      message: error.response.data?.message || `Request failed with status ${error.response.status}`,
    };
  }
  if (error.request) {
    return {
      success: false,
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the server. Please check your network connection.',
    };
  }
  return {
    success: false,
    status: 500,
    code: 'CLIENT_ERROR',
    message: error.message || 'Client request error.',
  };
}

export default apiClient;
