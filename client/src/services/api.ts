import axios from 'axios';

// Get or create persistent guest session id
export const getSessionId = (): string => {
  let sessionId = localStorage.getItem('liberty_session_id');
  if (!sessionId) {
    sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem('liberty_session_id', sessionId);
  }
  return sessionId;
};

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach token & session ID
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('liberty_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers['x-session-id'] = getSessionId();
  return config;
});

// Response interceptor for unified error extraction
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (error.response?.status === 401 ? 'Invalid email or password' : null) ||
      (error.response?.status === 403 ? 'Access forbidden. Administrative privileges required.' : null) ||
      error.message ||
      'Unable to connect to server. Please check your connection and try again.';
    return Promise.reject(new Error(message));
  }
);
