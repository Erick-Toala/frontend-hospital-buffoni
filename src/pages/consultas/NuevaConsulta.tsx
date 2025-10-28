// src/pages/consultas/NuevaConsulta.tsx
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Save, X } from 'lucide-react';
import { PageHeader } from '../../components/layout';
import { Button, Input, Card } from '../../components/common';
import { EsquemaCorporal as EsquemaCorporalComponent } from '../../components/consultas';
import { consultaService } from '../../services';
import type {
    CreateConsulta008Dto,
    SignosVitales,
    EsquemaCorporal,
    MarcaCorporal
} from '../../types';
import toast from 'react-hot-toast';

// Tipo para el formulario (sin los objetos anidados)
interface FormularioData {
    motivoConsulta: string;
    enfermedadActual?: string;
    presionArterial: string;
    temperatura: string;
    peso: string;
    altura: string;
    examenFisico: string;
    diagnostico: string;
    tratamiento: string;
    observaciones?: string;
}

export const NuevaConsulta = () => {
    const navigate = useNavigate();
    const { pacienteId } = useParams<{ pacienteId: string }>();
    const [loading, setLoading] = useState(false);

    // Estado para esquema corporal (separado del formulario)
    const [esquemaCorporal, setEsquemaCorporal] = useState<EsquemaCorporal>({
        frontal: [],
        posterior: [],
    });

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormularioData>();

    // Manejadores para las marcas
    const handleMarcasFrontalesChange = (marcas: MarcaCorporal[]) => {
        setEsquemaCorporal((prev) => ({
            ...prev,
            frontal: marcas,
        }));
    };

    //   const handleMarcasPosterioresChange = (marcas: MarcaCorporal[]) => {
    //     setEsquemaCorporal((prev) => ({
    //       ...prev,
    //       posterior: marcas,
    //     }));
    //   };

    const onSubmit = async (data: FormularioData) => {
        if (!pacienteId) {
            toast.error('ID de paciente no válido');
            return;
        }

        setLoading(true);
        try {
            // Construir objeto de signos vitales
            const signosVitales: SignosVitales = {
                presionArterial: data.presionArterial,
                temperatura: parseFloat(data.temperatura),
                peso: parseFloat(data.peso),
                altura: parseFloat(data.altura),
            };

            const consultaData: CreateConsulta008Dto = {
                pacienteId,
                motivoConsulta: data.motivoConsulta,
                enfermedadActual: data.enfermedadActual,
                signosVitales,
                examenFisico: data.examenFisico,
                diagnostico: data.diagnostico,
                tratamiento: data.tratamiento,
                esquemaCorporal, // ← Tomado del estado
                observaciones: data.observaciones,
            };

            console.log('Datos a guardar:', consultaData); // ← Debug

            // Guardar consulta
            consultaService.createConsulta(consultaData, 'current-doctor-id');

            toast.success('Consulta registrada exitosamente');
            navigate(`/pacientes/${pacienteId}`);
        } catch (error) {
            console.error('Error al guardar consulta:', error);
            toast.error('Error al guardar la consulta');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <PageHeader
                title="Nueva Consulta (Formulario 008)"
                subtitle="Registro de atención ambulatoria"
                backButton
                backTo={`/pacientes/${pacienteId}`}
            />

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Sección 1: Motivo de Consulta */}
                <Card title="1. Motivo de Consulta">
                    <div className="space-y-4">
                        <Input
                            label="Motivo de Consulta"
                            placeholder="Ej: Dolor de cabeza, fiebre..."
                            {...register('motivoConsulta', {
                                required: 'El motivo de consulta es obligatorio',
                                minLength: { value: 5, message: 'Mínimo 5 caracteres' },
                            })}
                            error={errors.motivoConsulta?.message}
                            required
                        />

                        <div>
                            <label className="label">Enfermedad Actual (Anamnesis)</label>
                            <textarea
                                className="input min-h-[100px]"
                                placeholder="Describa la historia de la enfermedad actual..."
                                {...register('enfermedadActual')}
                            />
                        </div>
                    </div>
                </Card>

                {/* Sección 2: Signos Vitales */}
                <Card title="2. Signos Vitales">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Presión Arterial"
                            placeholder="120/80"
                            {...register('presionArterial', {
                                required: 'La presión arterial es obligatoria',
                                pattern: {
                                    value: /^\d{2,3}\/\d{2,3}$/,
                                    message: 'Formato inválido (ej: 120/80)',
                                },
                            })}
                            error={errors.presionArterial?.message}
                            required
                        />

                        <Input
                            label="Temperatura (°C)"
                            type="number"
                            step="0.1"
                            placeholder="36.5"
                            {...register('temperatura', {
                                required: 'La temperatura es obligatoria',
                                min: { value: 30, message: 'Temperatura muy baja' },
                                max: { value: 45, message: 'Temperatura muy alta' },
                            })}
                            error={errors.temperatura?.message}
                            required
                        />

                        <Input
                            label="Peso (kg)"
                            type="number"
                            step="0.1"
                            placeholder="70.5"
                            {...register('peso', {
                                required: 'El peso es obligatorio',
                                min: { value: 1, message: 'Peso inválido' },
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
                                min: { value: 50, message: 'Altura inválida' },
                            })}
                            error={errors.altura?.message}
                            required
                        />
                    </div>
                </Card>

                {/* Sección 3: Examen Físico */}
                <Card title="3. Examen Físico">
                    <div>
                        <label className="label">Hallazgos del Examen Físico *</label>
                        <textarea
                            className="input min-h-[120px]"
                            placeholder="Describa los hallazgos relevantes del examen físico..."
                            {...register('examenFisico', {
                                required: 'El examen físico es obligatorio',
                                minLength: { value: 10, message: 'Mínimo 10 caracteres' },
                            })}
                        />
                        {errors.examenFisico && (
                            <p className="error-message">{errors.examenFisico.message}</p>
                        )}
                    </div>
                </Card>

                {/* Sección 4: Esquema Corporal */}
                <Card title="4. Esquema Corporal">
                    <div className="space-y-6">
                        <p className="text-sm text-gray-600">
                            Haz clic sobre la imagen del cuerpo para marcar las zonas afectadas.
                            Puedes agregar múltiples marcas y editarlas posteriormente.
                        </p>

                        {/* Contador de marcas */}
                        {esquemaCorporal.frontal.length > 0 && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                <p className="text-sm text-blue-800">
                                    ✓ {esquemaCorporal.frontal.length} marca(s) registrada(s) en vista frontal
                                </p>
                            </div>
                        )}

                        {/* Vista Frontal */}
                        <div>
                            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                                <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm">
                                    Vista Frontal
                                </span>
                            </h4>
                            <EsquemaCorporalComponent
                                marcas={esquemaCorporal.frontal}
                                onChange={handleMarcasFrontalesChange}
                            />
                        </div>

                        {/* Vista Posterior - Descomenta si tienes imagen posterior */}
                        {/* 
            <div className="pt-6 border-t border-gray-200">
              <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm">
                  Vista Posterior
                </span>
              </h4>
              <EsquemaCorporalComponent
                marcas={esquemaCorporal.posterior}
                onChange={handleMarcasPosterioresChange}
              />
            </div>
            */}
                    </div>
                </Card>

                {/* Sección 5: Diagnóstico */}
                <Card title="5. Diagnóstico">
                    <div className="space-y-4">
                        <Input
                            label="Diagnóstico Principal (CIE-10)"
                            placeholder="Ej: J00 - Rinofaringitis aguda (resfriado común)"
                            {...register('diagnostico', {
                                required: 'El diagnóstico es obligatorio',
                                minLength: { value: 3, message: 'Mínimo 3 caracteres' },
                            })}
                            error={errors.diagnostico?.message}
                            required
                            helperText="Ingresa el código CIE-10 y su descripción"
                        />
                    </div>
                </Card>

                {/* Sección 6: Tratamiento */}
                <Card title="6. Tratamiento y Plan">
                    <div className="space-y-4">
                        <div>
                            <label className="label">Tratamiento Prescrito *</label>
                            <textarea
                                className="input min-h-[120px]"
                                placeholder="Describa el tratamiento, medicamentos, dosis, frecuencia..."
                                {...register('tratamiento', {
                                    required: 'El tratamiento es obligatorio',
                                    minLength: { value: 10, message: 'Mínimo 10 caracteres' },
                                })}
                            />
                            {errors.tratamiento && (
                                <p className="error-message">{errors.tratamiento.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="label">Observaciones y Seguimiento</label>
                            <textarea
                                className="input min-h-[80px]"
                                placeholder="Recomendaciones, próxima cita, etc..."
                                {...register('observaciones')}
                            />
                        </div>
                    </div>
                </Card>

                {/* Botones de acción */}
                <div className="flex justify-end gap-3 sticky bottom-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => navigate(`/pacientes/${pacienteId}`)}
                        disabled={loading}
                    >
                        <X className="h-4 w-4 mr-2" />
                        Cancelar
                    </Button>
                    <Button type="submit" loading={loading}>
                        <Save className="h-4 w-4 mr-2" />
                        Guardar Consulta
                    </Button>
                </div>
            </form>
        </>
    );
};