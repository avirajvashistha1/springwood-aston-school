import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8000/api';

// Lazy import to avoid circular dependency — resolved at call time
let _store = null;
const getStore = () => {
  if (!_store) _store = require('../store/authStore').useAuthStore;
  return _store;
};

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Inject access token
apiClient.interceptors.request.use(
  (config) => {
    const token = getStore().getState().accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// Auto-refresh on 401
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        });
      }
      originalRequest._retry = true;
      isRefreshing = true;
      const refreshToken = getStore().getState().refreshToken;
      try {
        const { data } = await axios.post(`${BASE_URL}/auth/refresh/`, {
          refresh: refreshToken,
        });
        const newAccess = data.access;
        const newRefresh = data.refresh || refreshToken;
        getStore().getState().setTokens(newAccess, newRefresh);
        processQueue(null, newAccess);
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return apiClient(originalRequest);
      } catch (err) {
        processQueue(err, null);
        getStore().getState().logout();
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  },
);

export const authApi = {
  login: (email, password) => apiClient.post('/auth/login/', { email, password }),
  logout: (refresh) => apiClient.post('/auth/logout/', { refresh }),
  me: () => apiClient.get('/auth/me/'),
  updateMe: (data) => apiClient.patch('/auth/me/', data),
  passwordResetRequest: (email) => apiClient.post('/auth/password-reset/', { email }),
};

export const newsApi = {
  list: (params) => apiClient.get('/news/', { params }),
  detail: (id) => apiClient.get(`/news/${id}/`),
};

export const eventsApi = {
  list: (params) => apiClient.get('/events/', { params }),
  upcoming: () => apiClient.get('/events/upcoming/'),
};

export const classesApi = {
  list: () => apiClient.get('/classes/'),
  detail: (id) => apiClient.get(`/classes/${id}/`),
};

export const timetableApi = {
  list: (params) => apiClient.get('/timetable/', { params }),
};

export const homeworkApi = {
  list: (params) => apiClient.get('/homework/', { params }),
  detail: (id) => apiClient.get(`/homework/${id}/`),
  submit: (id, data) => apiClient.post(`/homework/${id}/submit/`, data),
};

export const resultsApi = {
  list: (params) => apiClient.get('/results/', { params }),
};

export const attendanceApi = {
  list: (params) => apiClient.get('/attendance/', { params }),
};

export const staffApi = {
  list: (params) => apiClient.get('/staff/', { params }),
};

export const galleryApi = {
  albums: () => apiClient.get('/gallery/'),
  album: (id) => apiClient.get(`/gallery/${id}/`),
};

export const feesApi = {
  list: () => apiClient.get('/fees/'),
  createIntent: (id) => apiClient.post(`/fees/${id}/create_intent/`),
};

export const notificationsApi = {
  registerToken: (token, deviceType) =>
    apiClient.post('/notifications/register-token/', { token, device_type: deviceType }),
  history: () => apiClient.get('/notifications/history/'),
  send: (data) => apiClient.post('/notifications/send/', data),
};

export const contactApi = {
  submit: (data) => apiClient.post('/contact/', data),
};
