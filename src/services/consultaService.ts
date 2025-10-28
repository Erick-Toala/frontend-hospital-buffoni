import type { Consulta008, CreateConsulta008Dto } from '../types';

const STORAGE_KEY = 'consultas_008';

class ConsultaService {
  /**
   * Obtener todas las consultas de un paciente
   */
  getConsultasByPaciente(pacienteId: string): Consulta008[] {
    const consultas = this.getAllConsultas();
    return consultas.filter((c) => c.pacienteId === pacienteId);
  }

  /**
   * Obtener una consulta por ID
   */
  getConsultaById(id: string): Consulta008 | null {
    const consultas = this.getAllConsultas();
    return consultas.find((c) => c.id === id) || null;
  }

  /**
   * Crear nueva consulta
   */
  createConsulta(data: CreateConsulta008Dto, doctorId: string): Consulta008 {
    const consultas = this.getAllConsultas();
    
    // Obtener info del doctor del localStorage (desde auth)
    const userStr = localStorage.getItem('user');
    const doctor = userStr ? JSON.parse(userStr) : null;

    const newConsulta: Consulta008 = {
      id: this.generateId(),
      ...data,
      doctor: {
        id: doctor?.id || doctorId,
        nombres: doctor?.nombres || 'Doctor',
        apellidos: doctor?.apellidos || 'Desconocido',
      },
      fecha: new Date().toISOString(),
      estado: 'FINALIZADA',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    consultas.push(newConsulta);
    this.saveConsultas(consultas);

    return newConsulta;
  }

  /**
   * Actualizar consulta
   */
  updateConsulta(id: string, data: Partial<CreateConsulta008Dto>): Consulta008 | null {
    const consultas = this.getAllConsultas();
    const index = consultas.findIndex((c) => c.id === id);

    if (index === -1) return null;

    consultas[index] = {
      ...consultas[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };

    this.saveConsultas(consultas);
    return consultas[index];
  }

  /**
   * Eliminar consulta
   */
  deleteConsulta(id: string): boolean {
    const consultas = this.getAllConsultas();
    const filtered = consultas.filter((c) => c.id !== id);

    if (filtered.length === consultas.length) return false;

    this.saveConsultas(filtered);
    return true;
  }

  // === Métodos privados ===

  private getAllConsultas(): Consulta008[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  private saveConsultas(consultas: Consulta008[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consultas));
  }

  private generateId(): string {
    return `consulta-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const consultaService = new ConsultaService();