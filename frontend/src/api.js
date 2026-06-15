import axios from 'axios';
import { io } from 'socket.io-client';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// WebSocket connection
let socket = null;

export const connectSocket = (userId) => {
  if (socket) {
    socket.disconnect();
  }
  
  socket = io('http://localhost:5000');
  
  socket.on('connect', () => {
    console.log('Connected to WebSocket');
    socket.emit('subscribe_stocks', userId);
  });
  
  socket.on('stock_update', (stocks) => {
    console.log('Stock update received:', stocks);
  });
  
  socket.on('disconnect', () => {
    console.log('Disconnected from WebSocket');
  });
  
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

export const stocksAPI = {
  getAll: () => api.get('/stocks'),
  getBySymbol: (symbol) => api.get(`/stocks/${symbol}`),
  initialize: () => api.post('/stocks/initialize'),
};

export const subscriptionsAPI = {
  get: () => api.get('/subscriptions'),
  subscribe: (data) => api.post('/subscriptions/subscribe', data),
  unsubscribe: (symbol) => api.delete(`/subscriptions/unsubscribe/${symbol}`),
};

export default api;
