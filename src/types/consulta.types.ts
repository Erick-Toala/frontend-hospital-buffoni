export interface SignosVitales {
    presionArterial: string; // Ej: "120/80"
    temperatura: number; // °C
    frecuenciaCardiaca?: number; // ppm
    frecuenciaRespiratoria?: number; // rpm
    saturacionOxigeno?: number; // %
    peso: number; // kg
    altura: number; // cm
}

export type TipoMarca = 'dolor' | 'lesion' | 'intervencion' | 'otro';

export interface MarcaCorporal {
    id: string;
    x: number; // Porcentaje (0-100)
    y: number; // Porcentaje (0-100)
    tipo: TipoMarca;
    descripcion: string;
    color: string; // Hex color
}

export interface EsquemaCorporal {
    frontal: MarcaCorporal[];
    posterior: MarcaCorporal[];
}

export interface Consulta008 {
    id: string;
    pacienteId: string;
    fecha: string; // ISO date

    // Doctor que atendió
    doctor: {
        id: string;
        nombres: string;
        apellidos: string;
    };

    // Secciones del formulario
    motivoConsulta: string;
    enfermedadActual?: string;

    signosVitales: SignosVitales;

    examenFisico: string;

    esquemaCorporal: EsquemaCorporal;

    diagnostico: string; // CIE-10
    diagnosticosSecundarios?: string[];

    tratamiento: string;
    indicacionesMedicas?: string;

    // Seguimiento
    proximaCita?: string; // ISO date
    observaciones?: string;

    // Metadatos
    estado: 'EN_CURSO' | 'FINALIZADA';
    createdAt: string;
    updatedAt: string;
}

export interface CreateConsulta008Dto {
    pacienteId: string;
    motivoConsulta: string;
    enfermedadActual?: string;
    signosVitales: SignosVitales;
    examenFisico: string;
    esquemaCorporal: EsquemaCorporal;
    diagnostico: string;
    tratamiento: string;
    proximaCita?: string;
    observaciones?: string;
}