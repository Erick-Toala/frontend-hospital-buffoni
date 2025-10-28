
export const Genero = {
    MASCULINO: 'MASCULINO',
    FEMENINO: 'FEMENINO',
    OTRO: 'OTRO',
} as const;

export type Genero = typeof Genero[keyof typeof Genero];

export const EstadoPaciente = {
    ACTIVO: 'ACTIVO',
    INACTIVO: 'INACTIVO',
} as const;

export type EstadoPaciente = typeof EstadoPaciente[keyof typeof EstadoPaciente];

export interface Paciente {
    id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    fechaNacimiento: string;
    genero: Genero;
    telefono?: string | null;
    email?: string | null;
    direccion?: string | null;
    peso: number;
    altura: number;
    estado: EstadoPaciente;
    fechaRegistro: string;
    fechaActualizacion: string;
    edad?: number;
    imc?: number;
}

export interface CreatePacienteDto {
    nombres: string;
    apellidos: string;
    cedula: string;
    fechaNacimiento: string;
    genero: Genero;
    telefono?: string;
    email?: string;
    direccion?: string;
    peso: number;
    altura: number;
}

export interface UpdatePacienteDto extends Partial<CreatePacienteDto> {
    estado?: EstadoPaciente;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface SearchResponse<T> extends PaginatedResponse<T> {
    meta: PaginatedResponse<T>['meta'] & {
        query: string;
    };
}