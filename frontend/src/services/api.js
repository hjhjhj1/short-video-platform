import axios from 'axios';
import useUserStore from '../store/userStore';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = useUserStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      useUserStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me')
};

export const userApi = {
  getUserById: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  follow: (id) => api.post(`/users/${id}/follow`),
  unfollow: (id) => api.post(`/users/${id}/unfollow`),
  getFollowers: (id) => api.get(`/users/${id}/followers`),
  getFollowing: (id) => api.get(`/users/${id}/following`),
  getUserVideos: (id, params) => api.get(`/users/${id}/videos`, { params }),
  getLikedVideos: (id, params) => api.get(`/users/${id}/liked`, { params }),
  getCollectedVideos: (id, params) => api.get(`/users/${id}/collected`, { params })
};

export const videoApi = {
  getVideos: (params) => api.get('/videos', { params }),
  getFeed: (params) => api.get('/videos/feed', { params }),
  getVideoById: (id) => api.get(`/videos/${id}`),
  uploadVideo: (data, onUploadProgress) => 
    api.post('/videos/upload', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress
    }),
  likeVideo: (id, userId) => api.post(`/videos/${id}/like`, { userId }),
  unlikeVideo: (id, userId) => api.post(`/videos/${id}/unlike`, { userId }),
  collectVideo: (id, userId) => api.post(`/videos/${id}/collect`, { userId }),
  uncollectVideo: (id, userId) => api.post(`/videos/${id}/uncollect`, { userId }),
  shareVideo: (id) => api.post(`/videos/${id}/share`),
  getComments: (id, params) => api.get(`/videos/${id}/comments`, { params }),
  addComment: (id, data) => api.post(`/videos/${id}/comments`, data)
};

export const messageApi = {
  getConversations: () => api.get('/messages/conversations'),
  getConversation: (userId) => api.get(`/messages/conversation/${userId}`),
  sendMessage: (data) => api.post('/messages/send', data),
  deleteMessage: (id) => api.delete(`/messages/${id}`)
};

export default api;
