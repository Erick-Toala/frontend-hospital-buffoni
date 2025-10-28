import { useState } from 'react';
import { User, Mail, Shield, Key, Edit, Save, X } from 'lucide-react';
import { PageHeader } from '../../components/layout';
import { Card, Badge, Button, Input } from '../../components/common';
import { ChangePasswordModal } from '../../components/users';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services';
import { formatDate } from '../../utils';
import type { UserRole } from '../../types';
import toast from 'react-hot-toast';

export const Profile = () => {
    const { user, refreshUser } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const [nombres, setNombres] = useState(user?.nombres || '');
    const [apellidos, setApellidos] = useState(user?.apellidos || '');
    const [errors, setErrors] = useState<{ nombres?: string; apellidos?: string }>({});

    const getRoleBadge = (role: UserRole) => {
        const config = {
            ADMIN: { variant: 'danger' as const, label: 'Administrador' },
            DOCTOR: { variant: 'info' as const, label: 'Doctor' },
            ENFERMERO: { variant: 'success' as const, label: 'Enfermero' },
            RECEPCIONISTA: { variant: 'warning' as const, label: 'Recepcionista' },
        };
        return config[role] || config.DOCTOR;
    };

    const handleEdit = () => {
        setNombres(user?.nombres || '');
        setApellidos(user?.apellidos || '');
        setErrors({});
        setIsEditing(true);
    };

    const handleCancel = () => {
        setNombres(user?.nombres || '');
        setApellidos(user?.apellidos || '');
        setErrors({});
        setIsEditing(false);
    };

    const validateForm = () => {
        const newErrors: typeof errors = {};

        if (!nombres.trim()) {
            newErrors.nombres = 'Los nombres son obligatorios';
        } else if (nombres.length < 2) {
            newErrors.nombres = 'Mínimo 2 caracteres';
        }

        if (!apellidos.trim()) {
            newErrors.apellidos = 'Los apellidos son obligatorios';
        } else if (apellidos.length < 2) {
            newErrors.apellidos = 'Mínimo 2 caracteres';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validateForm() || !user) return;

        setLoading(true);
        try {
            await userService.update(user.id, {
                nombres: nombres.trim(),
                apellidos: apellidos.trim(),
            });

            toast.success('Perfil actualizado exitosamente');
            await refreshUser();
            setIsEditing(false);
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al actualizar perfil';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-600">No se pudo cargar la información del usuario</p>
            </div>
        );
    }

    const roleBadge = getRoleBadge(user.role);

    return (
        <>
            <PageHeader title="Mi Perfil" subtitle="Administra tu información personal y seguridad" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Columna principal */}
                <div className="lg:col-span-2 space-y-6">
                    <Card title="Información Personal">
                        {!isEditing ? (
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <User className="h-5 w-5 text-gray-400 mt-0.5" />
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
                                        <p className="text-xs text-gray-500 mt-1">
                                            El email no puede ser modificado
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Shield className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-500">Rol</p>
                                        <div className="mt-1">
                                            <Badge variant={roleBadge.variant}>{roleBadge.label}</Badge>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">
                                            El rol solo puede ser modificado por un administrador
                                        </p>
                                    </div>
                                </div>

                                <div className="flex justify-end pt-4 border-t border-gray-200">
                                    <Button onClick={handleEdit}>
                                        <Edit className="h-4 w-4 mr-2" />
                                        Editar Información
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <Input
                                    label="Nombres"
                                    value={nombres}
                                    onChange={(e) => setNombres(e.target.value)}
                                    error={errors.nombres}
                                    required
                                />

                                <Input
                                    label="Apellidos"
                                    value={apellidos}
                                    onChange={(e) => setApellidos(e.target.value)}
                                    error={errors.apellidos}
                                    required
                                />

                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <p className="text-sm text-gray-600">
                                        <strong>Email:</strong> {user.email}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">No modificable</p>
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                                    <Button variant="secondary" onClick={handleCancel} disabled={loading}>
                                        <X className="h-4 w-4 mr-2" />
                                        Cancelar
                                    </Button>
                                    <Button onClick={handleSave} loading={loading}>
                                        <Save className="h-4 w-4 mr-2" />
                                        Guardar Cambios
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Card>

                    <Card title="Seguridad">
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Key className="h-5 w-5 text-gray-400 mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-sm text-gray-500">Contraseña</p>
                                    <p className="font-medium text-gray-900">••••••••</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Última actualización:{' '}
                                        {user.updatedAt ? formatDate(user.updatedAt) : 'Desconocida'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4 border-t border-gray-200">
                                <Button onClick={() => setChangePasswordModalOpen(true)}>
                                    <Key className="h-4 w-4 mr-2" />
                                    Cambiar Contraseña
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Columna lateral */}
                <div className="space-y-6">
                    <Card title="Información de la Cuenta">
                        <div className="space-y-3 text-sm">
                            <div>
                                <p className="text-gray-500">Estado de la Cuenta</p>
                                <Badge variant={user.isActive ? 'success' : 'danger'} size="md">
                                    {user.isActive ? 'Activa' : 'Inactiva'}
                                </Badge>
                            </div>

                            <div>
                                <p className="text-gray-500">Fecha de Registro</p>
                                <p className="font-medium text-gray-900">
                                    {user.createdAt ? formatDate(user.createdAt) : 'N/A'}
                                </p>
                            </div>

                            {user.updatedAt && (
                                <div>
                                    <p className="text-gray-500">Última Actualización</p>
                                    <p className="font-medium text-gray-900">{formatDate(user.updatedAt)}</p>
                                </div>
                            )}
                        </div>
                    </Card>

                    <Card title="Permisos de tu Rol">
                        <div className="space-y-2 text-sm">
                            {user.role === 'ADMIN' && (
                                <>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Acceso completo al sistema</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Gestión de usuarios</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Todos los módulos</span>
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
                                        <span>Registro de consultas</span>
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
                                </>
                            )}

                            {user.role === 'RECEPCIONISTA' && (
                                <>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Registro de pacientes</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>Agendamiento de citas</span>
                                    </div>
                                </>
                            )}
                        </div>
                    </Card>
                </div>
            </div>

            {/* Modal de cambio de contraseña */}
            <ChangePasswordModal
                isOpen={changePasswordModalOpen}
                onClose={() => setChangePasswordModalOpen(false)}
                onSuccess={() => {
                    toast.success('Contraseña actualizada exitosamente');
                }}
            />
        </>
    );
};