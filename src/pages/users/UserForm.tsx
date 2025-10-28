import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Save, X, Eye, EyeOff } from 'lucide-react';
import { PageHeader } from '../../components/layout';
import { Button, Input, Select, Card } from '../../components/common';
import { useUsers } from '../../hooks';
import { userService } from '../../services';
import type { User, UserRole } from '../../types';
import toast from 'react-hot-toast';

interface UserFormData {
    email: string;
    password?: string;
    nombres: string;
    apellidos: string;
    role: UserRole;
}

export const UserForm = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const isEditMode = Boolean(id);

    const { createUser, updateUser, loading } = useUsers();
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<UserFormData>();

    // Cargar datos del usuario si es modo edición
    useEffect(() => {
        if (isEditMode && id) {
            userService
                .getById(id)
                .then((user) => {
                    setCurrentUser(user);
                    reset({
                        nombres: user.nombres,
                        apellidos: user.apellidos,
                        email: user.email,
                        role: user.role,
                    });
                })
                .catch((error) => {
                    console.error('Error al cargar usuario:', error);
                    toast.error('Error al cargar los datos del usuario');
                    navigate('/usuarios');
                });
        }
    }, [isEditMode, id, reset, navigate]);

    const onSubmit = async (data: UserFormData) => {
        try {
            if (isEditMode && id) {
                // Actualizar usuario (sin password)
                await updateUser(id, {
                    nombres: data.nombres,
                    apellidos: data.apellidos,
                    role: data.role,
                });
            } else {
                // Crear nuevo usuario
                if (!data.password) {
                    toast.error('La contraseña es obligatoria');
                    return;
                }
                await createUser({
                    email: data.email,
                    password: data.password,
                    nombres: data.nombres,
                    apellidos: data.apellidos,
                    role: data.role,
                });
            }
            navigate('/usuarios');
        } catch (error) {
            console.error('Error al guardar usuario:', error);
        }
    };

    return (
        <>
            <PageHeader
                title={isEditMode ? 'Editar Usuario' : 'Nuevo Usuario'}
                subtitle={
                    isEditMode
                        ? 'Actualiza la información del usuario'
                        : 'Registra un nuevo usuario en el sistema'
                }
                backButton
                backTo="/usuarios"
            />

            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="space-y-6">
                    {/* Información del Usuario */}
                    <Card title="Información del Usuario">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Nombres"
                                placeholder="Ej: Juan Carlos"
                                {...register('nombres', {
                                    required: 'Los nombres son obligatorios',
                                    minLength: { value: 2, message: 'Mínimo 2 caracteres' },
                                })}
                                error={errors.nombres?.message}
                                required
                            />

                            <Input
                                label="Apellidos"
                                placeholder="Ej: Pérez García"
                                {...register('apellidos', {
                                    required: 'Los apellidos son obligatorios',
                                    minLength: { value: 2, message: 'Mínimo 2 caracteres' },
                                })}
                                error={errors.apellidos?.message}
                                required
                            />

                            <Input
                                label="Email"
                                type="email"
                                placeholder="ejemplo@centro.com"
                                {...register('email', {
                                    required: 'El email es obligatorio',
                                    pattern: {
                                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: 'Email inválido',
                                    },
                                })}
                                error={errors.email?.message}
                                required
                                disabled={isEditMode} // No permitir cambiar email en edición
                                helperText={
                                    isEditMode
                                        ? 'El email no puede ser modificado'
                                        : 'Este será el email de acceso al sistema'
                                }
                            />

                            <Select
                                label="Rol"
                                {...register('role', {
                                    required: 'El rol es obligatorio',
                                })}
                                options={[
                                    { value: '', label: 'Selecciona un rol' },
                                    { value: 'ADMIN', label: 'Administrador' },
                                    { value: 'DOCTOR', label: 'Doctor' },
                                    { value: 'ENFERMERO', label: 'Enfermero' },
                                    { value: 'RECEPCIONISTA', label: 'Recepcionista' },
                                ]}
                                error={errors.role?.message}
                                required
                            />

                            {!isEditMode && (
                                <div className="md:col-span-2 relative">
                                    <Input
                                        label="Contraseña"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Mínimo 6 caracteres"
                                        {...register('password', {
                                            required: !isEditMode && 'La contraseña es obligatoria',
                                            minLength: {
                                                value: 6,
                                                message: 'La contraseña debe tener al menos 6 caracteres',
                                            },
                                        })}
                                        error={errors.password?.message}
                                        required={!isEditMode}
                                        helperText="El usuario deberá cambiar su contraseña en el primer inicio de sesión"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-5 w-5" />
                                        ) : (
                                            <Eye className="h-5 w-5" />
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </Card>

                    {isEditMode && (
                        <Card>
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <p className="text-sm text-blue-800">
                                    💡 <strong>Nota:</strong> La contraseña no puede ser modificada desde aquí. Si
                                    el usuario necesita cambiar su contraseña, puede hacerlo desde su perfil
                                    personal.
                                </p>
                            </div>
                        </Card>
                    )}

                    {/* Descripción de Roles */}
                    <Card title="Información sobre Roles">
                        <div className="space-y-3 text-sm">
                            <div className="flex items-start gap-2">
                                <span className="font-semibold text-red-600 min-w-[120px]">Administrador:</span>
                                <span className="text-gray-600">
                                    Acceso total al sistema. Puede gestionar usuarios, pacientes, consultas y todas
                                    las funcionalidades.
                                </span>
                            </div>
                            <div className="flex items-start gap-2">
                                <span className="font-semibold text-blue-600 min-w-[120px]">Doctor:</span>
                                <span className="text-gray-600">
                                    Puede gestionar pacientes y registrar consultas médicas (Formulario 008).
                                </span>
                            </div>
                            <div className="flex items-start gap-2">
                                <span className="font-semibold text-green-600 min-w-[120px]">Enfermero:</span>
                                <span className="text-gray-600">
                                    Puede ver pacientes y actualizar signos vitales y datos clínicos.
                                </span>
                            </div>
                            <div className="flex items-start gap-2">
                                <span className="font-semibold text-yellow-600 min-w-[120px]">Recepcionista:</span>
                                <span className="text-gray-600">
                                    Puede registrar pacientes nuevos y agendar citas.
                                </span>
                            </div>
                        </div>
                    </Card>

                    {/* Botones de acción */}
                    <div className="flex justify-end gap-3">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => navigate('/usuarios')}
                            disabled={loading}
                        >
                            <X className="h-4 w-4 mr-2" />
                            Cancelar
                        </Button>
                        <Button type="submit" loading={loading}>
                            <Save className="h-4 w-4 mr-2" />
                            {isEditMode ? 'Actualizar Usuario' : 'Crear Usuario'}
                        </Button>
                    </div>
                </div>
            </form>
        </>
    );
};