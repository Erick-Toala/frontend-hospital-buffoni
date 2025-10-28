// src/services/authService.ts
import { apiClient } from '../config/axios.config';
import type { LoginCredentials, AuthResponse, User } from '../types';

class AuthService {
    private readonly TOKEN_KEY = 'accessToken';
    private readonly REFRESH_TOKEN_KEY = 'refreshToken';
    private readonly USER_KEY = 'user';

    /**
     * Login real (conectado con backend)
     */
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
        const { accessToken, refreshToken, user } = response.data;

        this.setTokens(accessToken, refreshToken);
        this.setUser(user);

        return response.data;
    }

    /**
     * Registro de nuevo usuario
     */
    async register(data: {
        email: string;
        password: string;
        nombres: string;
        apellidos: string;
    }): Promise<AuthResponse> {
        const response = await apiClient.post<AuthResponse>('/auth/register', data);
        const { accessToken, refreshToken, user } = response.data;

        this.setTokens(accessToken, refreshToken);
        this.setUser(user);

        return response.data;
    }

    /**
     * Logout
     */
    async logout(): Promise<void> {
        const refreshToken = this.getRefreshToken();

        if (refreshToken) {
            try {
                await apiClient.post('/auth/logout', { refreshToken });
            } catch (error) {
                console.error('Error al hacer logout:', error);
            }
        }

        this.clearAuth();
    }

    /**
     * Obtener usuario actual
     */
    async getCurrentUser(): Promise<User | null> {
        try {
            const response = await apiClient.get<User>('/auth/me');
            return response.data;
        } catch (error) {
            console.error('Error al obtener usuario actual:', error);
            return null;
        }
    }

    /**
     * Refresh token
     */
    async refreshAccessToken(): Promise<string> {
        const refreshToken = this.getRefreshToken();

        if (!refreshToken) {
            throw new Error('No refresh token available');
        }

        const response = await apiClient.post<{ accessToken: string }>('/auth/refresh', {
            refreshToken,
        });

        const { accessToken } = response.data;
        this.setAccessToken(accessToken);
        return accessToken;
    }

    /**
     * Cambiar contraseña
     */
    async changePassword(currentPassword: string, newPassword: string): Promise<void> {
        await apiClient.post('/auth/change-password', {
            currentPassword,
            newPassword,
        });
    }

    /**
     * Verificar si hay una sesión activa
     */
    isAuthenticated(): boolean {
        return !!(this.getAccessToken() && this.getUser());
    }

    // === Métodos de localStorage ===

    private setTokens(accessToken: string, refreshToken: string): void {
        localStorage.setItem(this.TOKEN_KEY, accessToken);
        localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
    }

    private setAccessToken(accessToken: string): void {
        localStorage.setItem(this.TOKEN_KEY, accessToken);
    }

    private setUser(user: User): void {
        localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }

    getAccessToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    getRefreshToken(): string | null {
        return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    }

    getUser(): User | null {
        const userStr = localStorage.getItem(this.USER_KEY);
        if (!userStr) return null;

        try {
            return JSON.parse(userStr);
        } catch {
            return null;
        }
    }

    clearAuth(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.REFRESH_TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
    }
}

export const authService = new AuthService();