import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
export const IS_MOCK_MODE = !API_BASE_URL || import.meta.env.VITE_USE_MOCK_DATA === 'true';
export const IS_AUTH_MOCK_MODE =
  import.meta.env.VITE_USE_MOCK_AUTH === 'true' ||
  (!API_BASE_URL && import.meta.env.VITE_USE_MOCK_AUTH !== 'false');

/**
 * Shared Axios client for the Taskora API. Access tokens stay in session storage
 * and are sent only as bearer headers; API credentials never belong in the frontend.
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
