// src/pages/users/UserDetail.tsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Edit, Trash2, Mail, Calendar, Shield, UserCheck, UserX } from 'lucide-react';
import { PageHeader } from '../../components/layout';
import { Button, Card, Badge, LoadingSpinner, ConfirmationModal } from '../../components/common';
import { useUsers } from '../../hooks';
import { userService } from '../../services';
import { formatDate } from '../../utils';
import type { User, UserRole } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const UserDetail = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { user: currentUser } = useAuth();
    const { deactivateUser } = useUsers();

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const isCurrentUser = user?.id === currentUser?.id;

    useEffect(() => {
        if (id) {
            userService
                .getById(id)
                .then((data) => {
                    setUser(data);
                    setLoading(false);
                })
                .catch((error) => {
                    console.error('Error al cargar usuario:', error);
                    setLoading(false);
                });
        }
    }, [id]);

    const handleDelete = async () => {
        if (!id || !user) return;

        try {
            await deactivateUser(id);
            setDeleteModalOpen(false);
            navigate('/usuarios');
        } catch (error) {
            console.error('Error al desactivar usuario:', error);
        }
    };

    const getRoleBadge = (role: UserRole) => {
        const config = {
            ADMIN: { variant: 'danger' as const, label: 'Administrador', icon: Shield },
            DOCTOR: { variant: 'info' as const, label: 'Doctor', icon: UserCheck },
            ENFERMERO: { variant: 'success' as const, label: 'Enfermero', icon: UserCheck },
            RECEPCIONISTA: { variant: 'warning' as const, label: 'Recepcionista', icon: UserCheck },
        };
        return config[role] || config.DOCTOR;
    };

    if (loading || !user) {
        return <LoadingSpinner fullScreen text="Cargando información del usuario..." />;
    }

    const roleBadge = getRoleBadge(user.role);

    return (
        <>
            <PageHeader
                title={`${user.nombres} ${user.apellidos}`}
                subtitle={user.email}
                backButton
                backTo="/usuarios"
                action={
                    !isCurrentUser && (
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => navigate(`/usuarios/${id}/editar`)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Editar
                            </Button>
                            {user.isActive && (
                                <Button variant="danger" onClick={() => setDeleteModalOpen(true)}>
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Desactivar
                                </Button>
                            )}
                        </div>
                    )
                }
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Columna principal */}
                <div className="lg:col-span-2 space-y-6">
                    <Card title="Información Personal">
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <UserCheck className="h-5 w-5 text-gray-400 mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-sm text-gray-500">Nombre Completo</p>
                                    <p className="font-medium text-gray-900">
                                        {user.nombres} {user.apellidos}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Mail className="h-5 w-5 text-gray-400 mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-sm text-gray-500">Email</p>
                                    <p className="font-medium text-gray-900">{user.email}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Shield className="h-5 w-5 text-gray-400 mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-sm text-gray-500">Rol</p>
                                    <div className="mt-1">
                                        <Badge variant={roleBadge.variant}>
                                            <roleBadge.icon className="h-3 w-3 mr-1 inline" />
                                            {roleBadge.label}
                                        </Badge>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-sm text-gray-500">Fecha de Registro</p>
                                    <p className="font-medium text-gray-900">
                                        {user.createdAt ? formatDate(user.createdAt) : 'N/A'}
                                    </p>
                                </div>
                            </div>

                            {user.updatedAt && (
                                <div className="flex items-start gap-3">
                                    <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-500">Última Actualización</p>
                                        <p className="font-medium text-gray-900">{formatDate(user.updatedAt)}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </Card>

                    {/* Permisos según rol */}
                    <Card title="Permisos del Rol">
                        <div className="space-y-3 text-sm">
                            {user.role === 'ADMIN' && (
                                <>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Gestión completa de usuarios</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Gestión completa de pacientes</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Acceso a todas las consultas</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Acceso a reportes y estadísticas</span>
                                    </div>
                                </>
                            )}

                            {user.role === 'DOCTOR' && (
                                <>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Gestión de pacientes</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Registro de consultas médicas</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Visualización de historial médico</span>
                                    </div>
                                </>
                            )}

                            {user.role === 'ENFERMERO' && (
                                <>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Visualización de pacientes</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Actualización de signos vitales</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Lectura de consultas médicas</span>
                                    </div>
                                </>
                            )}

                            {user.role === 'RECEPCIONISTA' && (
                                <>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Registro de nuevos pacientes</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Agendamiento de citas</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Visualización de pacientes</span>
                                    </div>
                                </>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Columna lateral */}
                <div className="space-y-6">
                    <Card title="Estado">
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500 mb-2">Estado Actual</p>
                                <Badge variant={user.isActive ? 'success' : 'danger'} size="md">
                                    {user.isActive ? (
                                        <>
                                            <UserCheck className="h-4 w-4 mr-1 inline" />
                                            Activo
                                        </>
                                    ) : (
                                        <>
                                            <UserX className="h-4 w-4 mr-1 inline" />
                                            Inactivo
                                        </>
                                    )}
                                </Badge>
                            </div>

                            {user.isActive ? (
                                <p className="text-sm text-gray-600">
                                    Este usuario puede iniciar sesión y acceder al sistema.
                                </p>
                            ) : (
                                <p className="text-sm text-gray-600">
                                    Este usuario ha sido desactivado y no puede iniciar sesión.
                                </p>
                            )}
                        </div>
                    </Card>

                    {isCurrentUser && (
                        <Card>
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <p className="text-sm text-blue-800">
                                    👤 <strong>Este es tu usuario</strong>
                                    <br />
                                    Puedes editar tu perfil desde la sección "Mi Perfil" en el menú de usuario.
                                </p>
                            </div>
                        </Card>
                    )}

                    <Card title="Información del Sistema">
                        <div className="space-y-3 text-sm">
                            <div>
                                <p className="text-gray-500">ID del Usuario</p>
                                <p className="font-mono text-xs text-gray-600 break-all mt-1">{user.id}</p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Modal de confirmación */}
            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="¿Desactivar usuario?"
                message={`¿Estás seguro de que deseas desactivar a ${user.nombres} ${user.apellidos}? El usuario no podrá iniciar sesión pero sus datos se conservarán.`}
                confirmText="Sí, desactivar"
                cancelText="Cancelar"
                variant="warning"
            />
        </>
    );
};