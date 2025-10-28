export const UserRole = {
    ADMIN: 'ADMIN',
    DOCTOR: 'DOCTOR',
    ENFERMERO: 'ENFERMERO',
    RECEPCIONISTA: 'RECEPCIONISTA',
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];


export interface User {
    id: string;
    email: string;
    nombres: string;
    apellidos: string;
    role: UserRole;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
    nombres: string;
    apellidos: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user: User;
}

export interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}