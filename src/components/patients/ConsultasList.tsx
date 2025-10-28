// src/components/patients/ConsultasList.tsx
import { useNavigate } from 'react-router-dom';
import { Calendar, User, FileText, Eye, Plus } from 'lucide-react';
import { Card, Button, EmptyState, Badge } from '../common';
import { formatDate } from '../../utils';
import type { Consulta008 } from '../../types';

interface ConsultasListProps {
  consultas: Consulta008[];
  pacienteId: string;
}

export const ConsultasList = ({ consultas, pacienteId }: ConsultasListProps) => {
  const navigate = useNavigate();

  if (consultas.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<FileText className="h-16 w-16" />}
          title="No hay consultas registradas"
          description="Este paciente aún no tiene consultas médicas registradas"
          action={
            <Button onClick={() => navigate(`/pacientes/${pacienteId}/consulta/nueva`)}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Consulta
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">
          Historial de Consultas ({consultas.length})
        </h3>
        <Button
          size="sm"
          onClick={() => navigate(`/pacientes/${pacienteId}/consulta/nueva`)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nueva Consulta
        </Button>
      </div>

      <div className="space-y-3">
        {consultas.map((consulta) => (
          <Card
            key={consulta.id}
            hoverable
            className="cursor-pointer"
            onClick={() => navigate(`/pacientes/${pacienteId}/consulta/${consulta.id}`)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className="text-sm font-medium text-gray-900">
                    {formatDate(consulta.fecha, 'dd/MM/yyyy HH:mm')}
                  </span>
                  <Badge variant={consulta.estado === 'FINALIZADA' ? 'success' : 'warning'}>
                    {consulta.estado}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <User className="h-4 w-4" />
                  <span>
                    Dr. {consulta.doctor.nombres} {consulta.doctor.apellidos}
                  </span>
                </div>

                <div className="flex items-start gap-2 text-sm text-gray-700">
                  <FileText className="h-4 w-4 mt-0.5 text-gray-400" />
                  <div>
                    <p className="font-medium">{consulta.motivoConsulta}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      Diagnóstico: {consulta.diagnostico}
                    </p>
                  </div>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/pacientes/${pacienteId}/consulta/${consulta.id}`);
                }}
              >
                <Eye className="h-4 w-4 mr-1" />
                Ver
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};