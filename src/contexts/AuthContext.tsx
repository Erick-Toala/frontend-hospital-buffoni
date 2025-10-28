import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services';
import type { LoginCredentials, AuthState } from '../types';
import toast from 'react-hot-toast';

interface AuthContextType extends AuthState {
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [state, setState] = useState<AuthState>({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: true,
    });

    // Verificar sesión al cargar la app
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const accessToken = authService.getAccessToken();
            const refreshToken = authService.getRefreshToken();
            const user = authService.getUser();

            if (accessToken && user) {
                // Verificar que el token sea válido obteniendo el usuario actual
                try {
                    const currentUser = await authService.getCurrentUser();

                    if (currentUser) {
                        setState({
                            user: currentUser,
                            accessToken,
                            refreshToken,
                            isAuthenticated: true,
                            isLoading: false,
                        });
                        return;
                    }
                } catch (error) {
                    // Token inválido o expirado
                    authService.clearAuth();
                }
            }

            setState({
                user: null,
                accessToken: null,
                refreshToken: null,
                isAuthenticated: false,
                isLoading: false,
            });
        } catch (error) {
            console.error('Error checking auth:', error);
            setState({
                user: null,
                accessToken: null,
                refreshToken: null,
                isAuthenticated: false,
                isLoading: false,
            });
        }
    };

    const login = async (credentials: LoginCredentials) => {
        try {
            setState((prev) => ({ ...prev, isLoading: true }));

            const response = await authService.login(credentials);

            setState({
                user: response.user,
                accessToken: response.accessToken,
                refreshToken: response.refreshToken,
                isAuthenticated: true,
                isLoading: false,
            });

            toast.success(`¡Bienvenido ${response.user.nombres}!`);
        } catch (error: any) {
            setState({
                user: null,
                accessToken: null,
                refreshToken: null,
                isAuthenticated: false,
                isLoading: false,
            });

            const message = error.response?.data?.message || 'Error al iniciar sesión';
            toast.error(message);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await authService.logout();

            setState({
                user: null,
                accessToken: null,
                refreshToken: null,
                isAuthenticated: false,
                isLoading: false,
            });

            toast.success('Sesión cerrada correctamente');
        } catch (error) {
            console.error('Error during logout:', error);

            // Limpiar de todas formas
            authService.clearAuth();
            setState({
                user: null,
                accessToken: null,
                refreshToken: null,
                isAuthenticated: false,
                isLoading: false,
            });

            toast.error('Error al cerrar sesión');
        }
    };

    const refreshUser = async () => {
        try {
            const user = await authService.getCurrentUser();
            if (user) {
                setState((prev) => ({ ...prev, user }));
            }
        } catch (error) {
            console.error('Error refreshing user:', error);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                ...state,
                login,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};