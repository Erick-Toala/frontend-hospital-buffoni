import { create } from 'zustand';
import type { Paciente } from '../types';

interface PatientState {
  patients: Paciente[];
  selectedPatient: Paciente | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  setPatients: (patients: Paciente[]) => void;
  setSelectedPatient: (patient: Paciente | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const usePatientStore = create<PatientState>((set) => ({
  patients: [],
  selectedPatient: null,
  loading: false,
  error: null,
  
  setPatients: (patients) => set({ patients }),
  setSelectedPatient: (patient) => set({ selectedPatient: patient }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));