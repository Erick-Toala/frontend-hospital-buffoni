import { Routes, Route, Navigate } from 'react-router-dom';
import { PatientList } from './PatientList';
import { PatientForm } from './PatientForm';
import { PatientDetail } from './PatientDetail';
import { NuevaConsulta } from '../consultas/NuevaConsulta';
import { VerConsulta } from '../consultas/VerConsulta';

export const PatientsRouter = () => {
  return (
    <Routes>
      <Route index element={<PatientList />} />
      <Route path="nuevo" element={<PatientForm />} />
      <Route path=":id" element={<PatientDetail />} />
      <Route path=":id/editar" element={<PatientForm />} />
      <Route path=":pacienteId/consulta/nueva" element={<NuevaConsulta />} />
      <Route path=":pacienteId/consulta/:consultaId" element={<VerConsulta />} />
      <Route path="*" element={<Navigate to="/pacientes" replace />} />
    </Routes>
  );
};