import { useNavigate } from 'react-router-dom';
import { Eye, Edit, Trash2, Shield, UserCheck, UserX } from 'lucide-react';
import { Badge } from '../common';
import { formatDate } from '../../utils';
import type { User, UserRole } from '../../types';

interface UserTableProps {
    users: User[];
    loading?: boolean;
    onDeactivate?: (id: string, name: string) => void;
    currentUserId?: string;
}

export const UserTable = ({ users, loading, onDeactivate, currentUserId }: UserTableProps) => {
    const navigate = useNavigate();

    const getRoleBadge = (role: UserRole) => {
        const config = {
            ADMIN: { variant: 'danger' as const, label: 'Admin', icon: Shield },
            DOCTOR: { variant: 'info' as const, label: 'Doctor', icon: UserCheck },
            ENFERMERO: { variant: 'success' as const, label: 'Enfermero', icon: UserCheck },
            RECEPCIONISTA: { variant: 'warning' as const, label: 'Recepcionista', icon: UserCheck },
        };
        return config[role] || config.DOCTOR;
    };

    if (loading) {
        return (
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-8 text-center">
                    <div className="animate-pulse space-y-3">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-16 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (users.length === 0) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
                <p className="text-gray-500">No hay usuarios registrados</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Usuario
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Email
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Rol
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Estado
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Fecha Registro
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Acciones
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users.map((user) => {
                            const roleBadge = getRoleBadge(user.role);
                            const isCurrentUser = user.id === currentUserId;

                            return (
                                <tr
                                    key={user.id}
                                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                                    onClick={() => navigate(`/usuarios/${user.id}`)}
                                >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                                                <span className="text-primary-600 font-semibold text-sm">
                                                    {user.nombres.charAt(0)}
                                                    {user.apellidos.charAt(0)}
                                                </span>
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-gray-900">
                                                    {user.nombres} {user.apellidos}
                                                    {isCurrentUser && (
                                                        <span className="ml-2 text-xs text-primary-600">(Tú)</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {user.email}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Badge variant={roleBadge.variant}>
                                            <roleBadge.icon className="h-3 w-3 mr-1 inline" />
                                            {roleBadge.label}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Badge variant={user.isActive ? 'success' : 'danger'}>
                                            {user.isActive ? (
                                                <>
                                                    <UserCheck className="h-3 w-3 mr-1 inline" />
                                                    Activo
                                                </>
                                            ) : (
                                                <>
                                                    <UserX className="h-3 w-3 mr-1 inline" />
                                                    Inactivo
                                                </>
                                            )}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {user.createdAt ? formatDate(user.createdAt) : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/usuarios/${user.id}`);
                                                }}
                                                className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                title="Ver detalle"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/usuarios/${user.id}/editar`);
                                                }}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Editar"
                                                disabled={isCurrentUser}
                                            >
                                                <Edit className="h-4 w-4" />
                                            </button>
                                            {onDeactivate && user.isActive && !isCurrentUser && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onDeactivate(user.id, `${user.nombres} ${user.apellidos}`);
                                                    }}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Desactivar"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};