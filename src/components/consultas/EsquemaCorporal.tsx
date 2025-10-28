import { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { Button, Modal, Select, Badge } from '../common';
import type { MarcaCorporal, TipoMarca } from '../../types';

interface EsquemaCorporalProps {
    marcas: MarcaCorporal[];
    onChange: (marcas: MarcaCorporal[]) => void;
    readonly?: boolean;
}

export const EsquemaCorporal = ({
    marcas,
    onChange,
    readonly = false
}: EsquemaCorporalProps) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const [showModal, setShowModal] = useState(false);
    const [editingMarca, setEditingMarca] = useState<MarcaCorporal | null>(null);

    // Estado temporal para nueva marca
    const [tempMarca, setTempMarca] = useState<Partial<MarcaCorporal> | null>(null);

    const IMAGE_URL = '/images/anatomia/cuerpohumano.jpg';
    const CANVAS_SIZE = 600; // Tamaño del canvas

    // Configuración de colores según tipo
    const TIPO_CONFIG: Record<TipoMarca, { color: string; label: string }> = {
        dolor: { color: '#ef4444', label: 'Dolor' },
        lesion: { color: '#f59e0b', label: 'Lesión' },
        intervencion: { color: '#3b82f6', label: 'Intervención' },
        otro: { color: '#8b5cf6', label: 'Otro' },
    };

    // Cargar imagen y dibujar en canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const image = new Image();
        image.crossOrigin = 'anonymous';

        image.onload = () => {
            // Calcular tamaño manteniendo aspect ratio
            const aspectRatio = image.width / image.height;
            let width = CANVAS_SIZE;
            let height = CANVAS_SIZE;

            if (aspectRatio > 1) {
                height = width / aspectRatio;
            } else {
                width = height * aspectRatio;
            }

            canvas.width = width;
            canvas.height = height;
            setImageSize({ width, height });

            // Dibujar imagen
            ctx.drawImage(image, 0, 0, width, height);

            setImageLoaded(true);

            // Dibujar marcas existentes
            drawMarcas(ctx, width, height);
        };

        image.onerror = () => {
            console.error('Error al cargar la imagen');
        };

        image.src = IMAGE_URL;
    }, []);

    // Redibujar cuando cambien las marcas
    useEffect(() => {
        if (imageLoaded) {
            redrawCanvas();
        }
    }, [marcas, imageLoaded]);

    const redrawCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Limpiar canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Redibujar imagen
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => {
            ctx.drawImage(image, 0, 0, imageSize.width, imageSize.height);
            drawMarcas(ctx, imageSize.width, imageSize.height);
        };
        image.src = IMAGE_URL;
    };

    const drawMarcas = (
        ctx: CanvasRenderingContext2D,
        width: number,
        height: number
    ) => {
        marcas.forEach((marca) => {
            const x = (marca.x / 100) * width;
            const y = (marca.y / 100) * height;

            // Dibujar círculo
            ctx.beginPath();
            ctx.arc(x, y, 12, 0, 2 * Math.PI);
            ctx.fillStyle = marca.color;
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Dibujar borde exterior
            ctx.beginPath();
            ctx.arc(x, y, 12, 0, 2 * Math.PI);
            ctx.strokeStyle = marca.color;
            ctx.lineWidth = 2;
            ctx.stroke();

            // Dibujar número dentro del círculo
            const index = marcas.indexOf(marca) + 1;
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(index.toString(), x, y);
        });
    };

    const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (readonly) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Convertir a porcentaje
        const xPercent = (x / imageSize.width) * 100;
        const yPercent = (y / imageSize.height) * 100;

        // Verificar si se hizo clic sobre una marca existente
        const clickedMarca = marcas.find((marca) => {
            const marcaX = (marca.x / 100) * imageSize.width;
            const marcaY = (marca.y / 100) * imageSize.height;
            const distance = Math.sqrt(
                Math.pow(x - marcaX, 2) + Math.pow(y - marcaY, 2)
            );
            return distance <= 12;
        });

        if (clickedMarca) {
            // Editar marca existente
            setEditingMarca(clickedMarca);
            setShowModal(true);
        } else {
            // Nueva marca
            setTempMarca({
                x: xPercent,
                y: yPercent,
                tipo: 'dolor',
                color: TIPO_CONFIG.dolor.color,
                descripcion: '',
            });
            setShowModal(true);
        }
    };

    const handleSaveMarca = (descripcion: string, tipo: TipoMarca) => {
        if (editingMarca) {
            // Actualizar marca existente
            const updated = marcas.map((m) =>
                m.id === editingMarca.id
                    ? { ...m, descripcion, tipo, color: TIPO_CONFIG[tipo].color }
                    : m
            );
            onChange(updated);
        } else if (tempMarca) {
            // Crear nueva marca
            const newMarca: MarcaCorporal = {
                id: `marca-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                x: tempMarca.x!,
                y: tempMarca.y!,
                tipo,
                descripcion,
                color: TIPO_CONFIG[tipo].color,
            };
            onChange([...marcas, newMarca]);
        }

        setShowModal(false);
        setEditingMarca(null);
        setTempMarca(null);
    };

    const handleDeleteMarca = (id: string) => {
        if (window.confirm('¿Eliminar esta marca?')) {
            onChange(marcas.filter((m) => m.id !== id));
        }
    };

    return (
        <div className="space-y-4">
            {/* Canvas */}
            <div className="flex justify-center">
                <div className="relative inline-block">
                    <canvas
                        ref={canvasRef}
                        onClick={handleCanvasClick}
                        className={`border-2 border-gray-300 rounded-lg ${readonly ? '' : 'cursor-crosshair'
                            }`}
                        style={{ maxWidth: '100%', height: 'auto' }}
                    />

                    {!readonly && (
                        <div className="absolute top-2 right-2 bg-white rounded-lg shadow-md p-2 text-xs text-gray-600">
                            <p className="font-medium">Haz clic para marcar</p>
                            <p>Click en marca para editar</p>
                        </div>
                    )}

                    {!imageLoaded && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                            <p className="text-gray-500">Cargando imagen...</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Lista de marcas */}
            {marcas.length > 0 && (
                <div className="space-y-2">
                    <h4 className="font-medium text-gray-900">
                        Marcas Registradas ({marcas.length})
                    </h4>
                    <div className="space-y-2">
                        {marcas.map((marca, index) => (
                            <div
                                key={marca.id}
                                className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200"
                            >
                                <div
                                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                    style={{ backgroundColor: marca.color }}
                                >
                                    {index + 1}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Badge
                                            variant={
                                                marca.tipo === 'dolor'
                                                    ? 'danger'
                                                    : marca.tipo === 'lesion'
                                                        ? 'warning'
                                                        : 'info'
                                            }
                                            size="sm"
                                        >
                                            {TIPO_CONFIG[marca.tipo].label}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-gray-700">{marca.descripcion}</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Posición: {marca.x.toFixed(1)}%, {marca.y.toFixed(1)}%
                                    </p>
                                </div>

                                {!readonly && (
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => {
                                                setEditingMarca(marca);
                                                setShowModal(true);
                                            }}
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            title="Editar"
                                        >
                                            <Edit2 className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteMarca(marca.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Eliminar"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Modal para agregar/editar marca */}
            <MarcaModal
                isOpen={showModal}
                onClose={() => {
                    setShowModal(false);
                    setEditingMarca(null);
                    setTempMarca(null);
                }}
                onSave={handleSaveMarca}
                marca={editingMarca}
                tipoConfig={TIPO_CONFIG}
            />
        </div>
    );
};

// Componente Modal para agregar/editar marca
interface MarcaModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (descripcion: string, tipo: TipoMarca) => void;
    marca: MarcaCorporal | null;
    tipoConfig: Record<TipoMarca, { color: string; label: string }>;
}

const MarcaModal = ({ isOpen, onClose, onSave, marca, tipoConfig }: MarcaModalProps) => {
    const [descripcion, setDescripcion] = useState('');
    const [tipo, setTipo] = useState<TipoMarca>('dolor');

    useEffect(() => {
        if (marca) {
            setDescripcion(marca.descripcion);
            setTipo(marca.tipo);
        } else {
            setDescripcion('');
            setTipo('dolor');
        }
    }, [marca, isOpen]);

    // función que reemplaza al submit
    const handleGuardar = () => {
        if (!descripcion.trim()) return;
        onSave(descripcion, tipo);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={marca ? 'Editar Marca' : 'Nueva Marca'}
            size="sm"
        >
            {/* Reemplazamos <form> por <div> */}
            <div className="space-y-4">
                <Select
                    label="Tipo de Marca"
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value as TipoMarca)}
                    options={Object.entries(tipoConfig).map(([key, value]) => ({
                        value: key,
                        label: value.label,
                    }))}
                    required
                />

                <div>
                    <label className="label">Descripción *</label>
                    <textarea
                        className="input min-h-[100px]"
                        placeholder="Describe la afección, síntoma o hallazgo..."
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                        required
                        autoFocus
                    />
                </div>

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button type="button" onClick={handleGuardar}>
                        <Plus className="h-4 w-4 mr-2" />
                        {marca ? 'Actualizar' : 'Agregar'}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};
