// src/config/axios.config.ts
import axios from 'axios';
import { authService } from '../services/authService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Flag para evitar múltiples intentos de refresh
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Interceptor de request - Añadir token JWT
apiClient.interceptors.request.use(
  (config) => {
    const token = authService.getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de response - Manejar errores de autenticación
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Si el error es 401 y no hemos intentado refrescar el token
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Si ya hay un refresh en proceso, esperar
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Intentar refrescar el token
        const newAccessToken = await authService.refreshAccessToken();

        // Actualizar el header del request original
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // Procesar la cola de requests pendientes
        processQueue(null, newAccessToken);

        isRefreshing = false;

        // Reintentar el request original
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Si falla el refresh, limpiar auth y redirigir al login
        processQueue(refreshError, null);
        isRefreshing = false;

        authService.clearAuth();
        window.location.href = '/login';

        return Promise.reject(refreshError);
      }
    }

    // Manejo de otros errores
    if (error.response) {
      const message = error.response.data?.message || 'Error en la petición';
      console.error('Error de respuesta:', message);
    } else if (error.request) {
      console.error('No hay respuesta del servidor');
    } else {
      console.error('Error:', error.message);
    }

    return Promise.reject(error);
  }
);