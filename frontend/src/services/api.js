import axios from 'axios';

/* ─── Axios instance ─── */
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

/* ─── Attach JWT to every request ─── */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('pg_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

/* ─── Global 401 redirect ─── */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('pg_user');
      localStorage.removeItem('pg_token');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

/* ════════════════════════════════════════════
   AUTH
════════════════════════════════════════════ */
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  // data: { username, email, fullName, password }

  login: (data) => api.post('/auth/login', data),
  // data: { username, password }
  // response: { token, user: { id, username, fullName, avatarUrl, bio } }
};

/* ════════════════════════════════════════════
   POSTS (main CRUD entity)
════════════════════════════════════════════ */
export const postApi = {
  /** Feed: posts from followed users + own posts */
  getFeed:   (page = 0, size = 10) => api.get(`/posts/feed?page=${page}&size=${size}`),

  /** All posts (used on Explore page) */
  getAll:    (page = 0, size = 12) => api.get(`/posts?page=${page}&size=${size}`),

  /** Single post */
  getById:   (id) => api.get(`/posts/${id}`),

  /** User's posts */
  getByUser: (username, page = 0) => api.get(`/posts/user/${username}?page=${page}`),

  /** CREATE */
  create: (data) => api.post('/posts', data),
  // data: { imageUrl, caption, tags[] }

  /** UPDATE */
  update: (id, data) => api.put(`/posts/${id}`, data),
  // data: { imageUrl, caption, tags[] }

  /** DELETE */
  delete: (id) => api.delete(`/posts/${id}`),

  /** Search by caption / tags */
  search: (query, page = 0) => api.get(`/posts/search?q=${encodeURIComponent(query)}&page=${page}`),

  /** Toggle WOW reaction */
  toggleWow: (postId) => api.post(`/posts/${postId}/wow`),

  /** Get WOW count + whether current user wowed */
  getWowInfo: (postId) => api.get(`/posts/${postId}/wow`),
};

/* ════════════════════════════════════════════
   COMMENTS
════════════════════════════════════════════ */
export const commentApi = {
  getAll:  (postId) => api.get(`/posts/${postId}/comments`),
  add:     (postId, text) => api.post(`/posts/${postId}/comments`, { text }),
  delete:  (postId, commentId) => api.delete(`/posts/${postId}/comments/${commentId}`),
};

/* ════════════════════════════════════════════
   USERS
════════════════════════════════════════════ */
export const userApi = {
  getProfile: (username) => api.get(`/users/${username}`),

  updateProfile: (data) => api.put('/users/me', data),
  // data: { fullName, bio, avatarUrl }

  search: (query, page = 0) => api.get(`/users/search?q=${encodeURIComponent(query)}&page=${page}`),

  getSuggested: () => api.get('/users/suggested'),

  follow:   (username) => api.post(`/users/${username}/follow`),
  unfollow: (username) => api.delete(`/users/${username}/follow`),

  getFollowers: (username) => api.get(`/users/${username}/followers`),
  getFollowing: (username) => api.get(`/users/${username}/following`),
};

export default api;
