// src/hooks/usePatients.ts
import { useState, useCallback } from 'react';
import { patientService } from '../services';
import { usePatientStore } from '../store';
import type { CreatePacienteDto, UpdatePacienteDto } from '../types';
import toast from 'react-hot-toast';

export const usePatients = () => {
    const [loading, setLoading] = useState(false);
    const { setPatients, setSelectedPatient } = usePatientStore();

    /**
     * Obtener todos los pacientes
     */
    const fetchPatients = useCallback(async (page: number = 1, limit: number = 10) => {
        setLoading(true);
        try {
            const response = await patientService.getAll(page, limit);
            setPatients(response.data);
            return response;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al obtener pacientes';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, [setPatients]);

    /**
     * Obtener un paciente por ID
     */
    const fetchPatientById = useCallback(async (id: string) => {
        setLoading(true);
        try {
            const patient = await patientService.getById(id);
            setSelectedPatient(patient);
            return patient;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al obtener el paciente';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, [setSelectedPatient]);

    /**
     * Buscar paciente por cédula
     */
    const fetchPatientByCedula = useCallback(async (cedula: string) => {
        setLoading(true);
        try {
            const patient = await patientService.getByCedula(cedula);
            return patient;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Paciente no encontrado';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Buscar pacientes
     */
    const searchPatients = useCallback(async (
        query: string,
        page: number = 1,
        limit: number = 10
    ) => {
        setLoading(true);
        try {
            const response = await patientService.search(query, page, limit);
            setPatients(response.data);
            return response;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error en la búsqueda';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, [setPatients]);

    /**
     * Crear paciente
     */
    const createPatient = useCallback(async (data: CreatePacienteDto) => {
        setLoading(true);
        try {
            const patient = await patientService.create(data);
            toast.success('Paciente registrado exitosamente');
            return patient;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al crear el paciente';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Actualizar paciente
     */
    const updatePatient = useCallback(async (id: string, data: UpdatePacienteDto) => {
        setLoading(true);
        try {
            const patient = await patientService.update(id, data);
            toast.success('Paciente actualizado exitosamente');
            return patient;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al actualizar el paciente';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Desactivar paciente
     */
    const deactivatePatient = useCallback(async (id: string) => {
        setLoading(true);
        try {
            const result = await patientService.deactivate(id);
            toast.success('Paciente desactivado exitosamente');
            return result;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al desactivar el paciente';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Eliminar paciente permanentemente
     */
    const deletePatient = useCallback(async (id: string) => {
        setLoading(true);
        try {
            const result = await patientService.delete(id);
            toast.success('Paciente eliminado permanentemente');
            return result;
        } catch (error: any) {
            const message = error.response?.data?.message || 'Error al eliminar el paciente';
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        loading,
        fetchPatients,
        fetchPatientById,
        fetchPatientByCedula,
        searchPatients,
        createPatient,
        updatePatient,
        deactivatePatient,
        deletePatient,
    };
};