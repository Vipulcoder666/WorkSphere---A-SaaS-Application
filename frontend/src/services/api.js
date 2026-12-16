import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: rawBaseUrl.trim(),
  timeout: 35000,
});

const MAX_COLD_START_RETRIES = 3;
const RETRY_DELAY_MS = 4000;

function emitColdStart(isWaking) {
  window.dispatchEvent(new CustomEvent('api:cold-start', { detail: isWaking }));
}

// Automatically attach JWT token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Automatically retry requests on Render free-tier cold starts (network error or 502/503/504)
api.interceptors.response.use(
  (response) => {
    emitColdStart(false);
    return response;
  },
  async (error) => {
    const config = error.config;
    const status = error.response?.status;
    const isColdStartError = !error.response || [502, 503, 504].includes(status);

    if (config && isColdStartError) {
      config.__retryCount = config.__retryCount || 0;

      if (config.__retryCount < MAX_COLD_START_RETRIES) {
        config.__retryCount += 1;
        emitColdStart(true);
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
        return api(config);
      }
    }

    emitColdStart(false);
    return Promise.reject(error);
  }
);

export default api;
