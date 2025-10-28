import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PageHeader } from '../../components/layout';
import {
    Button,
    SearchInput,
    LoadingSpinner,
    EmptyState,
    Select,
    ConfirmationModal,
} from '../../components/common';
import { UserTable } from '../../components/users';
import { useUsers } from '../../hooks';
import { useAuth } from '../../contexts/AuthContext';
import type { User } from '../../types';

export const UserList = () => {
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const { users, loading, fetchUsers, deactivateUser } = useUsers();

    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);

    // Modal de confirmación
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<{ id: string; name: string } | null>(null);

    // Cargar usuarios al montar
    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    // Filtrar usuarios
    useEffect(() => {
        let result = users;

        // Filtrar por búsqueda
        if (searchQuery) {
            result = result.filter(
                (u) =>
                    u.nombres.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    u.apellidos.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    u.email.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Filtrar por rol
        if (roleFilter !== 'all') {
            result = result.filter((u) => u.role === roleFilter);
        }

        // Filtrar por estado
        if (statusFilter !== 'all') {
            result = result.filter((u) =>
                statusFilter === 'active' ? u.isActive : !u.isActive
            );
        }

        setFilteredUsers(result);
    }, [users, searchQuery, roleFilter, statusFilter]);

    const handleDeleteClick = (id: string, name: string) => {
        setUserToDelete({ id, name });
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!userToDelete) return;

        try {
            await deactivateUser(userToDelete.id);
            setDeleteModalOpen(false);
            setUserToDelete(null);
            fetchUsers(); // Recargar lista
        } catch (error) {
            console.error('Error al desactivar usuario:', error);
        }
    };

    return (
        <>
            <PageHeader
                title="Gestión de Usuarios"
                subtitle="Administra los usuarios del sistema"
                action={
                    <Button onClick={() => navigate('/usuarios/nuevo')}>
                        <Plus className="h-4 w-4 mr-2" />
                        Nuevo Usuario
                    </Button>
                }
            />

            {/* Filtros y búsqueda */}
            <div className="mb-6 space-y-4">
                <div className="flex flex-col md:flex-row gap-3">
                    <div className="flex-1">
                        <SearchInput
                            placeholder="Buscar por nombre o email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onClear={() => setSearchQuery('')}
                        />
                    </div>
                    <Select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        options={[
                            { value: 'all', label: 'Todos los roles' },
                            { value: 'ADMIN', label: 'Admin' },
                            { value: 'DOCTOR', label: 'Doctor' },
                            { value: 'ENFERMERO', label: 'Enfermero' },
                            { value: 'RECEPCIONISTA', label: 'Recepcionista' },
                        ]}
                        className="w-full md:w-48"
                    />
                    <Select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        options={[
                            { value: 'all', label: 'Todos los estados' },
                            { value: 'active', label: 'Activos' },
                            { value: 'inactive', label: 'Inactivos' },
                        ]}
                        className="w-full md:w-48"
                    />
                </div>

                {(searchQuery || roleFilter !== 'all' || statusFilter !== 'all') && (
                    <p className="text-sm text-gray-600">
                        Mostrando {filteredUsers.length} de {users.length} usuarios
                    </p>
                )}
            </div>

            {/* Tabla */}
            {loading && !users.length ? (
                <LoadingSpinner text="Cargando usuarios..." />
            ) : filteredUsers.length === 0 ? (
                <EmptyState
                    title="No hay usuarios"
                    description={
                        searchQuery || roleFilter !== 'all' || statusFilter !== 'all'
                            ? 'No se encontraron usuarios con los filtros aplicados'
                            : 'Comienza creando tu primer usuario'
                    }
                    action={
                        !searchQuery && roleFilter === 'all' && statusFilter === 'all' ? (
                            <Button onClick={() => navigate('/usuarios/nuevo')}>
                                <Plus className="h-4 w-4 mr-2" />
                                Crear Usuario
                            </Button>
                        ) : undefined
                    }
                />
            ) : (
                <UserTable
                    users={filteredUsers}
                    loading={loading}
                    onDeactivate={handleDeleteClick}
                    currentUserId={currentUser?.id}
                />
            )}

            {/* Modal de confirmación */}
            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => {
                    setDeleteModalOpen(false);
                    setUserToDelete(null);
                }}
                onConfirm={handleConfirmDelete}
                title="¿Desactivar usuario?"
                message={`¿Estás seguro de que deseas desactivar a ${userToDelete?.name}? El usuario no podrá iniciar sesión pero sus datos se conservarán.`}
                confirmText="Sí, desactivar"
                cancelText="Cancelar"
                variant="warning"
            />
        </>
    );
};