import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Edit, Trash2, User, Mail, Phone, MapPin, Calendar, Activity } from 'lucide-react';
import { PageHeader } from '../../components/layout';
import {
  Button,
  Card,
  Badge,
  LoadingSpinner,
  ConfirmationModal
} from '../../components/common';
import { usePatients } from '../../hooks';
import { usePatientStore } from '../../store';
import { formatDate, getIMCClassification, getIMCColor } from '../../utils';
import { ConsultasList } from '../../components/patients';
import { consultaService } from '../../services';
import type { Consulta008 } from '../../types';

export const PatientDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { selectedPatient } = usePatientStore();
  const { fetchPatientById, deactivatePatient, loading } = usePatients();

  // Estados para el modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [consultas, setConsultas] = useState<Consulta008[]>([]);
  const [activeTab, setActiveTab] = useState<'info' | 'consultas'>('info');

  useEffect(() => {
    if (id) {
      fetchPatientById(id);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      const consultasPaciente = consultaService.getConsultasByPaciente(id);
      // Ordenar por fecha descendente (más reciente primero)
      const sorted = consultasPaciente.sort(
        (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
      );
      setConsultas(sorted);
    }
  }, [id]);

  const handleDeleteClick = () => {
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!id) return;

    setIsDeleting(true);
    try {
      await deactivatePatient(id);
      setDeleteModalOpen(false);
      navigate('/pacientes');
    } catch (error) {
      console.error('Error al desactivar paciente:', error);
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setDeleteModalOpen(false);
  };

  if (loading || !selectedPatient) {
    return <LoadingSpinner fullScreen text="Cargando información del paciente..." />;
  }

  const patient = selectedPatient;


  return (
    <>
      <PageHeader
        title={`${patient.nombres} ${patient.apellidos}`}
        subtitle={`Cédula: ${patient.cedula}`}
        backButton
        backTo="/pacientes"
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate(`/pacientes/${id}/editar`)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Button>
            <Button variant="danger" onClick={handleDeleteClick}>
              <Trash2 className="h-4 w-4 mr-2" />
              Desactivar
            </Button>
          </div>
        }
      />
      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="flex gap-6">
          <button
            onClick={() => setActiveTab('info')}
            className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'info'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
          >
            Información del Paciente
          </button>
          <button
            onClick={() => setActiveTab('consultas')}
            className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'consultas'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
          >
            Historial de Consultas ({consultas.length})
          </button>
        </nav>
      </div>
      {activeTab === 'info' ? (

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna izquierda - Información personal */}
          <div className="lg:col-span-2 space-y-6">
            <Card title="Información Personal">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Nombre Completo</p>
                    <p className="font-medium text-gray-900">
                      {patient.nombres} {patient.apellidos}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Cédula</p>
                    <p className="font-medium text-gray-900">{patient.cedula}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Fecha de Nacimiento</p>
                    <p className="font-medium text-gray-900">
                      {formatDate(patient.fechaNacimiento)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Género</p>
                    <p className="font-medium text-gray-900">{patient.genero}</p>
                  </div>
                </div>

                {patient.telefono && (
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Teléfono</p>
                      <p className="font-medium text-gray-900">{patient.telefono}</p>
                    </div>
                  </div>
                )}

                {patient.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium text-gray-900">{patient.email}</p>
                    </div>
                  </div>
                )}

                {patient.direccion && (
                  <div className="flex items-start gap-3 md:col-span-2">
                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Dirección</p>
                      <p className="font-medium text-gray-900">{patient.direccion}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            <Card title="Datos Clínicos">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Activity className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Peso</p>
                  <p className="text-2xl font-bold text-gray-900">{patient.peso} kg</p>
                </div>

                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <Activity className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Altura</p>
                  <p className="text-2xl font-bold text-gray-900">{patient.altura} cm</p>
                </div>

                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Activity className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">IMC</p>
                  <p className={`text-2xl font-bold ${getIMCColor(patient.imc || 0)}`}>
                    {patient.imc?.toFixed(1)}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {patient.imc && getIMCClassification(patient.imc)}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Columna derecha - Información adicional */}
          <div className="space-y-6">
            <Card title="Estado">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 mb-2">Estado Actual</p>
                  <Badge
                    variant={patient.estado === 'ACTIVO' ? 'success' : 'danger'}
                    size="md"
                  >
                    {patient.estado}
                  </Badge>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Edad</p>
                  <p className="text-lg font-semibold text-gray-900">{patient.edad} años</p>
                </div>
              </div>
            </Card>

            <Card title="Información del Sistema">
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500">Fecha de Registro</p>
                  <p className="text-sm font-medium text-gray-900">
                    {formatDate(patient.fechaRegistro)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Última Actualización</p>
                  <p className="text-sm font-medium text-gray-900">
                    {formatDate(patient.fechaActualizacion)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">ID del Paciente</p>
                  <p className="text-xs font-mono text-gray-600 break-all">
                    {patient.id}
                  </p>
                </div>
              </div>
            </Card>

            <Card title="Próximas Acciones">
              <div className="space-y-2">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => navigate(`/pacientes/${id}/editar`)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Editar Información
                </Button>

                <Button variant="outline" fullWidth disabled>
                  <Calendar className="h-4 w-4 mr-2" />
                  Agendar Cita
                </Button>

                <Button variant="outline" fullWidth disabled>
                  <Activity className="h-4 w-4 mr-2" />
                  Ver Historial Médico
                </Button>
              </div>

              <p className="text-xs text-gray-500 mt-3 text-center">
                Algunas funciones estarán disponibles próximamente
              </p>
            </Card>
          </div>
        </div>
      ) : (
        <ConsultasList consultas={consultas} pacienteId={id!} />
      )}

      {/* Modal de confirmación */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="¿Desactivar paciente?"
        message={`¿Estás seguro de que deseas desactivar a ${patient.nombres} ${patient.apellidos}? Su estado cambiará a INACTIVO pero sus datos se conservarán en el sistema.`}
        confirmText="Sí, desactivar"
        cancelText="Cancelar"
        variant="warning"
        loading={isDeleting}
      />
    </>
  );
};