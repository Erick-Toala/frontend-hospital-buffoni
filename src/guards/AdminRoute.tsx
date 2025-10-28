import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';

interface AdminRouteProps {
    children: React.ReactNode;
}

export const AdminRoute = ({ children }: AdminRouteProps) => {
    const { user, isLoading } = useAuth();
    const [hasShownToast, setHasShownToast] = useState(false);

    useEffect(() => {
        if (!isLoading && user && user.role !== 'ADMIN' && !hasShownToast) {
            toast.error('No tienes permisos para acceder a esta sección');
            setHasShownToast(true);
        }
    }, [isLoading, user, hasShownToast]);

    if (isLoading) {
        return null;
    }

    if (!user || user.role !== 'ADMIN') {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
};