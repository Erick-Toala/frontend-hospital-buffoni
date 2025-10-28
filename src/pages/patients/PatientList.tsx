// src/pages/patients/PatientList.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { PageHeader } from '../../components/layout';
import {
    Button,
    SearchInput,
    LoadingSpinner,
    EmptyState,
    ConfirmationModal // ← AÑADIR
} from '../../components/common';
import { PatientTable, Pagination } from '../../components/patients';
import { usePatients } from '../../hooks';
import { usePatientStore } from '../../store';

export const PatientList = () => {
    const navigate = useNavigate();
    const { patients } = usePatientStore();
    const { fetchPatients, searchPatients, deactivatePatient, loading } = usePatients();

    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isSearching, setIsSearching] = useState(false);

    // Estados para el modal de confirmación
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [patientToDelete, setPatientToDelete] = useState<{
        id: string;
        name: string;
    } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const ITEMS_PER_PAGE = 10;

    // Cargar pacientes al montar el componente
    useEffect(() => {
        loadPatients(1);
    }, []);

    const loadPatients = async (page: number) => {
        try {
            const response = await fetchPatients(page, ITEMS_PER_PAGE);
            setTotalPages(response.meta.totalPages);
            setCurrentPage(page);
        } catch (error) {
            console.error('Error al cargar pacientes:', error);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            setIsSearching(false);
            loadPatients(1);
            return;
        }

        try {
            setIsSearching(true);
            const response = await searchPatients(searchQuery, 1, ITEMS_PER_PAGE);
            setTotalPages(response.meta.totalPages);
            setCurrentPage(1);
        } catch (error) {
            console.error('Error en búsqueda:', error);
        }
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        setIsSearching(false);
        loadPatients(1);
    };

    const handlePageChange = (page: number) => {
        if (isSearching) {
            searchPatients(searchQuery, page, ITEMS_PER_PAGE);
        } else {
            loadPatients(page);
        }
    };

    // Abrir modal de confirmación
    const handleDeleteClick = (id: string, name: string) => {
        setPatientToDelete({ id, name });
        setDeleteModalOpen(true);
    };

    // Confirmar eliminación
    const handleConfirmDelete = async () => {
        if (!patientToDelete) return;

        setIsDeleting(true);
        try {
            await deactivatePatient(patientToDelete.id);
            setDeleteModalOpen(false);
            setPatientToDelete(null);

            // Recargar la lista actual
            if (isSearching) {
                handleSearch();
            } else {
                loadPatients(currentPage);
            }
        } catch (error) {
            console.error('Error al desactivar paciente:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    // Cancelar eliminación
    const handleCancelDelete = () => {
        setDeleteModalOpen(false);
        setPatientToDelete(null);
    };

    return (
        <>
            <PageHeader
                title="Pacientes"
                subtitle="Gestiona los pacientes del centro de salud"
                action={
                    <Button onClick={() => navigate('/pacientes/nuevo')}>
                        <Plus className="h-4 w-4 mr-2" />
                        Nuevo Paciente
                    </Button>
                }
            />

            {/* Buscador */}
            <div className="mb-6">
                <div className="flex gap-3">
                    <div className="flex-1">
                        <SearchInput
                            placeholder="Buscar por nombre, apellido o cédula..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onClear={handleClearSearch}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleSearch();
                                }
                            }}
                        />
                    </div>
                    <Button onClick={handleSearch} disabled={loading}>
                        <Search className="h-4 w-4 mr-2" />
                        Buscar
                    </Button>
                </div>
                {isSearching && (
                    <p className="text-sm text-gray-600 mt-2">
                        Mostrando resultados para: <span className="font-medium">"{searchQuery}"</span>
                    </p>
                )}
            </div>

            {/* Tabla de pacientes */}
            {loading && !patients.length ? (
                <LoadingSpinner text="Cargando pacientes..." />
            ) : patients.length === 0 ? (
                <EmptyState
                    title="No hay pacientes registrados"
                    description="Comienza agregando tu primer paciente al sistema"
                    action={
                        <Button onClick={() => navigate('/pacientes/nuevo')}>
                            <Plus className="h-4 w-4 mr-2" />
                            Registrar Paciente
                        </Button>
                    }
                />
            ) : (
                <>
                    <PatientTable
                        patients={patients}
                        loading={loading}
                        onDelete={handleDeleteClick} // ← Pasar la función actualizada
                    />

                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                </>
            )}

            {/* Modal de confirmación */}
            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={handleCancelDelete}
                onConfirm={handleConfirmDelete}
                title="¿Desactivar paciente?"
                message={`¿Estás seguro de que deseas desactivar al paciente ${patientToDelete?.name}? Esta acción cambiará su estado a INACTIVO.`}
                confirmText="Sí, desactivar"
                cancelText="Cancelar"
                variant="danger"
                loading={isDeleting}
            />
        </>
    );
};