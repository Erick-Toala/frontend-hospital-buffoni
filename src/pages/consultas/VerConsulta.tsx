// src/pages/consultas/VerConsulta.tsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, User, FileText, Activity, Thermometer } from 'lucide-react';
import { PageHeader } from '../../components/layout';
import { Card, Badge, LoadingSpinner } from '../../components/common';
import { EsquemaCorporal } from '../../components/consultas';
import { consultaService } from '../../services';
import { formatDate } from '../../utils';
import type { Consulta008 } from '../../types';

export const VerConsulta = () => {
    const { pacienteId, consultaId } = useParams<{ pacienteId: string; consultaId: string }>();
    const [consulta, setConsulta] = useState<Consulta008 | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (consultaId) {
            const data = consultaService.getConsultaById(consultaId);
            setConsulta(data);
            setLoading(false);
        }
    }, [consultaId]);

    if (loading) {
        return <LoadingSpinner fullScreen text="Cargando consulta..." />;
    }

    if (!consulta) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-600">Consulta no encontrada</p>
            </div>
        );
    }

    return (
        <>
            <PageHeader
                title="Detalle de Consulta"
                subtitle={`Formulario 008 - ${formatDate(consulta.fecha)}`}
                backButton
                backTo={`/pacientes/${pacienteId}`}
            />

            <div className="space-y-6">
                {/* Información General */}
                <Card>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-start gap-3">
                            <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                            <div>
                                <p className="text-sm text-gray-500">Fecha de Consulta</p>
                                <p className="font-medium text-gray-900">
                                    {formatDate(consulta.fecha, 'dd/MM/yyyy HH:mm')}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <User className="h-5 w-5 text-gray-400 mt-0.5" />
                            <div>
                                <p className="text-sm text-gray-500">Médico</p>
                                <p className="font-medium text-gray-900">
                                    Dr. {consulta.doctor.nombres} {consulta.doctor.apellidos}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Badge
                                variant={consulta.estado === 'FINALIZADA' ? 'success' : 'warning'}
                            >
                                {consulta.estado}
                            </Badge>
                        </div>
                    </div>
                </Card>

                {/* Motivo de Consulta */}
                <Card title="Motivo de Consulta">
                    <p className="text-gray-700">{consulta.motivoConsulta}</p>
                    {consulta.enfermedadActual && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                            <p className="text-sm font-medium text-gray-500 mb-1">Enfermedad Actual:</p>
                            <p className="text-gray-700">{consulta.enfermedadActual}</p>
                        </div>
                    )}
                </Card>

                {/* Signos Vitales */}
                <Card title="Signos Vitales">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center p-4 bg-red-50 rounded-lg">
                            <Activity className="h-6 w-6 text-red-600 mx-auto mb-2" />
                            <p className="text-xs text-gray-600">Presión Arterial</p>
                            <p className="text-lg font-bold text-gray-900">
                                {consulta.signosVitales.presionArterial}
                            </p>
                        </div>

                        <div className="text-center p-4 bg-orange-50 rounded-lg">
                            <Thermometer className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                            <p className="text-xs text-gray-600">Temperatura</p>
                            <p className="text-lg font-bold text-gray-900">
                                {consulta.signosVitales.temperatura}°C
                            </p>
                        </div>

                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <Activity className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                            <p className="text-xs text-gray-600">Peso</p>
                            <p className="text-lg font-bold text-gray-900">
                                {consulta.signosVitales.peso} kg
                            </p>
                        </div>

                        <div className="text-center p-4 bg-green-50 rounded-lg">
                            <Activity className="h-6 w-6 text-green-600 mx-auto mb-2" />
                            <p className="text-xs text-gray-600">Altura</p>
                            <p className="text-lg font-bold text-gray-900">
                                {consulta.signosVitales.altura} cm
                            </p>
                        </div>
                    </div>
                </Card>

                {/* Examen Físico */}
                <Card title="Examen Físico">
                    <p className="text-gray-700 whitespace-pre-wrap">{consulta.examenFisico}</p>
                </Card>

                {/* Esquema Corporal */}
                {(consulta.esquemaCorporal.frontal.length > 0 ||
                    consulta.esquemaCorporal.posterior.length > 0) && (
                        <Card title="Esquema Corporal">
                            <div className="space-y-6">
                                {consulta.esquemaCorporal.frontal.length > 0 && (
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-3">Vista Frontal</h4>
                                        <EsquemaCorporal
                                            marcas={consulta.esquemaCorporal.frontal}
                                            onChange={() => { }} // No editable
                                            readonly
                                        />
                                    </div>
                                )}

                                {consulta.esquemaCorporal.posterior.length > 0 && (
                                    <div className="pt-6 border-t border-gray-200">
                                        <h4 className="font-medium text-gray-900 mb-3">Vista Posterior</h4>
                                        <EsquemaCorporal
                                            marcas={consulta.esquemaCorporal.posterior}
                                            onChange={() => { }} // No editable
                                            readonly
                                        />
                                    </div>
                                )}
                            </div>
                        </Card>
                    )}

                {/* Diagnóstico */}
                <Card title="Diagnóstico">
                    <div className="flex items-start gap-3">
                        <FileText className="h-5 w-5 text-gray-400 mt-0.5" />
                        <p className="text-gray-700">{consulta.diagnostico}</p>
                    </div>
                </Card>

                {/* Tratamiento */}
                <Card title="Tratamiento">
                    <p className="text-gray-700 whitespace-pre-wrap">{consulta.tratamiento}</p>
                    {consulta.observaciones && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                            <p className="text-sm font-medium text-gray-500 mb-1">Observaciones:</p>
                            <p className="text-gray-700">{consulta.observaciones}</p>
                        </div>
                    )}
                </Card>
            </div>
        </>
    );
};