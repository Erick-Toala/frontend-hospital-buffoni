import { useState, useCallback } from 'react';
import { userService } from '../services';
import type { User, UserRole } from '../types';
import toast from 'react-hot-toast';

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

export const useUsers = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);

    /**
     * Obtener todos los usuarios
     */
    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const data = await userService.getAll();
            setUsers(data);
            return data;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al obtener usuarios';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Crear nuevo usuario
     */
    const createUser = useCallback(async (data: CreateUserData) => {
        setLoading(true);
        try {
            const newUser = await userService.create(data);
            toast.success('Usuario creado exitosamente');
            return newUser;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al crear usuario';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Actualizar usuario
     */
    const updateUser = useCallback(async (id: string, data: UpdateUserData) => {
        setLoading(true);
        try {
            const updatedUser = await userService.update(id, data);
            toast.success('Usuario actualizado exitosamente');
            return updatedUser;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al actualizar usuario';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Desactivar usuario
     */
    const deactivateUser = useCallback(async (id: string) => {
        setLoading(true);
        try {
            await userService.deactivate(id);
            toast.success('Usuario desactivado exitosamente');
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al desactivar usuario';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Cambiar contraseña
     */
    const changePassword = useCallback(
        async (currentPassword: string, newPassword: string) => {
            setLoading(true);
            try {
                await userService.changePassword(currentPassword, newPassword);
                toast.success('Contraseña actualizada exitosamente');
            } catch (error: any) {
                const message = error.response?.data?.message || 'Error al cambiar contraseña';
                toast.error(message);
                throw error;
            } finally {
                setLoading(false);
            }
        },
        []
    );

    return {
        users,
        loading,
        fetchUsers,
        createUser,
        updateUser,
        deactivateUser,
        changePassword,
    };
};