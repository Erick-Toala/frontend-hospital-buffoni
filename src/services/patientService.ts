import { apiClient } from '../config/axios.config';
import type {
    Paciente,
    CreatePacienteDto,
    UpdatePacienteDto,
    PaginatedResponse,
    SearchResponse,
} from '../types';

/**
 * Servicio para manejar todas las peticiones relacionadas con pacientes
 */
class PatientService {
    private readonly baseUrl = '/pacientes';

    /**
     * Obtener todos los pacientes con paginación
     */
    async getAll(page: number = 1, limit: number = 10): Promise<PaginatedResponse<Paciente>> {
        const response = await apiClient.get<PaginatedResponse<Paciente>>(this.baseUrl, {
            params: { page, limit },
        });
        return response.data;
    }

    /**
     * Obtener un paciente por ID
     */
    async getById(id: string): Promise<Paciente> {
        const response = await apiClient.get<Paciente>(`${this.baseUrl}/${id}`);
        return response.data;
    }

    /**
     * Buscar paciente por cédula
     */
    async getByCedula(cedula: string): Promise<Paciente> {
        const response = await apiClient.get<Paciente>(`${this.baseUrl}/cedula/${cedula}`);
        return response.data;
    }

    /**
     * Buscar pacientes por nombre, apellido o cédula
     */
    async search(
        query: string,
        page: number = 1,
        limit: number = 10
    ): Promise<SearchResponse<Paciente>> {
        const response = await apiClient.get<SearchResponse<Paciente>>(`${this.baseUrl}/search`, {
            params: { q: query, page, limit },
        });
        return response.data;
    }

    /**
     * Crear un nuevo paciente
     */
    async create(data: CreatePacienteDto): Promise<Paciente> {
        const response = await apiClient.post<Paciente>(this.baseUrl, data);
        return response.data;
    }

    /**
     * Actualizar un paciente
     */
    async update(id: string, data: UpdatePacienteDto): Promise<Paciente> {
        const response = await apiClient.patch<Paciente>(`${this.baseUrl}/${id}`, data);
        return response.data;
    }

    /**
     * Desactivar un paciente (soft delete)
     */
    async deactivate(id: string): Promise<{ message: string }> {
        const response = await apiClient.delete<{ message: string }>(`${this.baseUrl}/${id}`);
        return response.data;
    }

    /**
     * Eliminar permanentemente un paciente
     */
    async delete(id: string): Promise<{ message: string }> {
        const response = await apiClient.delete<{ message: string }>(`${this.baseUrl}/${id}/hard`);
        return response.data;
    }
}

// Exportar instancia única del servicio
export const patientService = new PatientService();