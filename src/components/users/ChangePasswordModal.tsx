import { useState } from 'react';
import { Eye, EyeOff, Key } from 'lucide-react';
import { Modal, Button, Input } from '../common';
import { useUsers } from '../../hooks';

interface ChangePasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export const ChangePasswordModal = ({
    isOpen,
    onClose,
    onSuccess,
}: ChangePasswordModalProps) => {
    const { changePassword, loading } = useUsers();

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState<{
        currentPassword?: string;
        newPassword?: string;
        confirmPassword?: string;
    }>({});

    const handleClose = () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setErrors({});
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
        onClose();
    };

    const validateForm = () => {
        const newErrors: typeof errors = {};

        if (!currentPassword) {
            newErrors.currentPassword = 'La contraseña actual es obligatoria';
        }

        if (!newPassword) {
            newErrors.newPassword = 'La nueva contraseña es obligatoria';
        } else if (newPassword.length < 6) {
            newErrors.newPassword = 'La contraseña debe tener al menos 6 caracteres';
        } else if (newPassword === currentPassword) {
            newErrors.newPassword = 'La nueva contraseña debe ser diferente a la actual';
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = 'Debes confirmar la nueva contraseña';
        } else if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = 'Las contraseñas no coinciden';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            await changePassword(currentPassword, newPassword);
            handleClose();
            if (onSuccess) onSuccess();
        } catch (error) {
            // El error ya se muestra en el toast desde useUsers
            console.error('Error al cambiar contraseña:', error);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Cambiar Contraseña" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-blue-800">
                        <Key className="h-4 w-4 inline mr-1" />
                        Por tu seguridad, necesitas ingresar tu contraseña actual para poder cambiarla.
                    </p>
                </div>

                {/* Contraseña actual */}
                <div className="relative">
                    <Input
                        label="Contraseña Actual"
                        type={showCurrentPassword ? 'text' : 'password'}
                        placeholder="Ingresa tu contraseña actual"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        error={errors.currentPassword}
                        required
                        autoFocus
                    />
                    <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                    >
                        {showCurrentPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                </div>

                {/* Nueva contraseña */}
                <div className="relative">
                    <Input
                        label="Nueva Contraseña"
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="Mínimo 6 caracteres"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        error={errors.newPassword}
                        required
                        helperText="Debe tener al menos 6 caracteres y ser diferente a la actual"
                    />
                    <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                    >
                        {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                </div>

                {/* Confirmar nueva contraseña */}
                <div className="relative">
                    <Input
                        label="Confirmar Nueva Contraseña"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Repite la nueva contraseña"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        error={errors.confirmPassword}
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                    >
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                </div>

                {/* Botones */}
                <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
                        Cancelar
                    </Button>
                    <Button type="submit" loading={loading}>
                        <Key className="h-4 w-4 mr-2" />
                        Cambiar Contraseña
                    </Button>
                </div>
            </form>
        </Modal>
    );
};