import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8001',
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000, // 60s (1 minute) — Optimized for faster responses
});

// ─── Attach JWT token to every request automatically ───
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('interviewai-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Handle 401s globally (expired/invalid token) ───
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('interviewai-token');
      // Don't redirect on auth endpoints — those handle their own errors
      if (!error.config.url?.startsWith('/auth/')) {
        window.location.href = '/auth';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ───
export const signupUser = (data) => {
  console.log('[API] Signup request:', { ...data, password: '***' });
  return api.post('/auth/signup', data)
    .then((r) => {
      console.log('[API] Signup success:', r.data);
      return r.data;
    })
    .catch((err) => {
      console.error('[API] Signup error:', err.response?.data || err.message);
      throw err;
    });
};

export const loginUser = (data) => {
  console.log('[API] Login request:', { ...data, password: '***' });
  return api.post('/auth/login', data)
    .then((r) => {
      console.log('[API] Login success:', r.data);
      return r.data;
    })
    .catch((err) => {
      console.error('[API] Login error:', err.response?.data || err.message);
      throw err;
    });
};

export const getMe = () =>
  api.get('/auth/me').then((r) => r.data);

// ─── State API ───
export const loadState = () =>
  api.get('/state/load').then((r) => r.data);

export const syncState = (data) =>
  api.post('/state/sync', data).then((r) => r.data);

// ─── AI / LLM API (unchanged) ───
export const evaluateProfile = (profile) =>
  api.post('/evaluate-profile', profile).then((r) => r.data);

export const generateResume = (data) =>
  api.post('/generate-resume', data).then((r) => r.data);

export const generateQuestions = (data) =>
  api.post('/generate-questions', data).then((r) => r.data);

export const evaluateAnswer = (data) =>
  api.post('/evaluate-answer', data).then((r) => r.data);

export const generateStudyPlan = (data) =>
  api.post('/generate-study-plan', data).then((r) => r.data);

export const getFeedback = (data) =>
  api.post('/feedback', data).then((r) => r.data);

export const reverseInterview = (data) =>
  api.post('/reverse-interview', data).then((r) => r.data);

export default api;
