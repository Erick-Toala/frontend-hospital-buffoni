import { apiClient } from '../config/axios.config';
import type { User, UserRole } from '../types';

interface CreateUserData {
    email: string;
    password: string;
    nombres: string;
    apellidos: string;
    role: UserRole;
}

interface UpdateUserData {
    nombres?: string;
    apellidos?: string;
    role?: UserRole;
    isActive?: boolean;
}

class UserService {
    private readonly baseUrl = '/users';

    /**
     * Obtener todos los usuarios (Solo ADMIN)
     */
    async getAll(): Promise<User[]> {
        const response = await apiClient.get<User[]>(this.baseUrl);
        return response.data;
    }

    /**
     * Obtener usuario por ID
     */
    async getById(id: string): Promise<User> {
        const response = await apiClient.get<User>(`${this.baseUrl}/${id}`);
        return response.data;
    }

    /**
     * Obtener perfil del usuario actual
     */
    async getProfile(): Promise<User> {
        const response = await apiClient.get<User>(`${this.baseUrl}/me`);
        return response.data;
    }

    /**
     * Crear nuevo usuario (Solo ADMIN)
     */
    async create(data: CreateUserData): Promise<User> {
        const response = await apiClient.post<User>(this.baseUrl, data);
        return response.data;
    }

    /**
     * Actualizar usuario (Solo ADMIN)
     */
    async update(id: string, data: UpdateUserData): Promise<User> {
        const response = await apiClient.patch<User>(`${this.baseUrl}/${id}`, data);
        return response.data;
    }

    /**
     * Desactivar usuario (Solo ADMIN)
     */
    async deactivate(id: string): Promise<void> {
        await apiClient.delete(`${this.baseUrl}/${id}`);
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
}

export const userService = new UserService();