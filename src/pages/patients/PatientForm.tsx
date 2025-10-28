import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { PageHeader } from '../../components/layout';
import { Button, Input, Select, Card, LoadingSpinner } from '../../components/common';
import { usePatients } from '../../hooks';
import { usePatientStore } from '../../store';
import { Genero } from '../../types';
import type { CreatePacienteDto, UpdatePacienteDto } from '../../types';

export const PatientForm = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const { selectedPatient } = usePatientStore();
  const { createPatient, updatePatient, fetchPatientById, loading } = usePatients();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreatePacienteDto | UpdatePacienteDto>();

  // Cargar datos del paciente si es modo edición
  useEffect(() => {
    if (isEditMode && id) {
      fetchPatientById(id);
    }
  }, [isEditMode, id]);

  // Rellenar formulario con datos del paciente
  useEffect(() => {
    if (isEditMode && selectedPatient) {
      reset({
        nombres: selectedPatient.nombres,
        apellidos: selectedPatient.apellidos,
        cedula: selectedPatient.cedula,
        fechaNacimiento: selectedPatient.fechaNacimiento.split('T')[0],
        genero: selectedPatient.genero,
        telefono: selectedPatient.telefono || '',
        email: selectedPatient.email || '',
        direccion: selectedPatient.direccion || '',
        peso: selectedPatient.peso,
        altura: selectedPatient.altura,
      });
    }
  }, [isEditMode, selectedPatient, reset]);

  const onSubmit = async (data: CreatePacienteDto | UpdatePacienteDto) => {
    try {
      if (isEditMode && id) {
        await updatePatient(id, data);
      } else {
        await createPatient(data as CreatePacienteDto);
      }
      navigate('/pacientes');
    } catch (error) {
      console.error('Error al guardar paciente:', error);
    }
  };

  if (isEditMode && loading && !selectedPatient) {
    return <LoadingSpinner fullScreen text="Cargando datos del paciente..." />;
  }

  return (
    <>
      <PageHeader
        title={isEditMode ? 'Editar Paciente' : 'Nuevo Paciente'}
        subtitle={isEditMode ? 'Actualiza la información del paciente' : 'Registra un nuevo paciente en el sistema'}
        backButton
        backTo="/pacientes"
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          {/* Información Personal */}
          <Card title="Información Personal">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nombres"
                placeholder="Ej: Juan Carlos"
                {...register('nombres', {
                  required: 'Los nombres son obligatorios',
                  minLength: { value: 2, message: 'Mínimo 2 caracteres' },
                  maxLength: { value: 100, message: 'Máximo 100 caracteres' },
                })}
                error={errors.nombres?.message}
                required
              />

              <Input
                label="Apellidos"
                placeholder="Ej: Pérez García"
                {...register('apellidos', {
                  required: 'Los apellidos son obligatorios',
                  minLength: { value: 2, message: 'Mínimo 2 caracteres' },
                  maxLength: { value: 100, message: 'Máximo 100 caracteres' },
                })}
                error={errors.apellidos?.message}
                required
              />

              <Input
                label="Cédula"
                placeholder="1234567890"
                maxLength={10}
                {...register('cedula', {
                  required: 'La cédula es obligatoria',
                  pattern: {
                    value: /^[0-9]{10}$/,
                    message: 'La cédula debe tener 10 dígitos',
                  },
                })}
                error={errors.cedula?.message}
                required
                disabled={isEditMode} // No permitir cambiar cédula en edición
              />

              <Input
                label="Fecha de Nacimiento"
                type="date"
                {...register('fechaNacimiento', {
                  required: 'La fecha de nacimiento es obligatoria',
                })}
                error={errors.fechaNacimiento?.message}
                required
              />

              <Select
                label="Género"
                placeholder="Selecciona el género"
                options={[
                  { value: Genero.MASCULINO, label: 'Masculino' },
                  { value: Genero.FEMENINO, label: 'Femenino' },
                  { value: Genero.OTRO, label: 'Otro' },
                ]}
                {...register('genero', {
                  required: 'El género es obligatorio',
                })}
                error={errors.genero?.message}
                required
              />

              <Input
                label="Teléfono"
                type="tel"
                placeholder="0987654321"
                {...register('telefono', {
                  minLength: { value: 7, message: 'Mínimo 7 dígitos' },
                  maxLength: { value: 15, message: 'Máximo 15 dígitos' },
                })}
                error={errors.telefono?.message}
              />

              <Input
                label="Email"
                type="email"
                placeholder="ejemplo@correo.com"
                {...register('email', {
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Email inválido',
                  },
                })}
                error={errors.email?.message}
              />

              <div className="md:col-span-2">
                <Input
                  label="Dirección"
                  placeholder="Av. Principal #123, Ciudad"
                  {...register('direccion', {
                    minLength: { value: 5, message: 'Mínimo 5 caracteres' },
                    maxLength: { value: 200, message: 'Máximo 200 caracteres' },
                  })}
                  error={errors.direccion?.message}
                />
              </div>
            </div>
          </Card>

          {/* Datos Clínicos */}
          <Card title="Datos Clínicos">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Peso (kg)"
                type="number"
                step="0.1"
                placeholder="70.5"
                {...register('peso', {
                  required: 'El peso es obligatorio',
                  min: { value: 1, message: 'El peso debe ser mayor a 0' },
                  max: { value: 500, message: 'Peso inválido' },
                  valueAsNumber: true,
                })}
                error={errors.peso?.message}
                required
              />

              <Input
                label="Altura (cm)"
                type="number"
                step="0.1"
                placeholder="175"
                {...register('altura', {
                  required: 'La altura es obligatoria',
                  min: { value: 50, message: 'La altura debe ser mayor a 50 cm' },
                  max: { value: 250, message: 'Altura inválida' },
                  valueAsNumber: true,
                })}
                error={errors.altura?.message}
                required
              />
            </div>
          </Card>

          {/* Botones de acción */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/pacientes')}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              {isEditMode ? 'Actualizar Paciente' : 'Registrar Paciente'}
            </Button>
          </div>
        </div>
      </form>
    </>
  );
};