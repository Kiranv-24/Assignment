import axios from 'axios';
import { io } from 'socket.io-client';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const WS_URL = process.env.REACT_APP_WS_URL || 'http://localhost:5000';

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

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error('API Error:', error.response.data);
      if (error.response.status === 401) {
        // Unauthorized - clear token and redirect to login
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.message);
    } else {
      // Error in request setup
      console.error('Request Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// WebSocket connection
let socket = null;

export const connectSocket = (userId) => {
  if (socket) {
    socket.disconnect();
  }
  
  socket = io(WS_URL, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5
  });
  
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
  
  socket.on('error', (error) => {
    console.error('WebSocket error:', error);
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
