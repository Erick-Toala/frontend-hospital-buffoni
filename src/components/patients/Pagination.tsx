import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export const Pagination = ({ currentPage, totalPages, onPageChange }: PaginationProps) => {
    const getPageNumbers = () => {
        const pages: (number | string)[] = [];
        const showEllipsis = totalPages > 7;

        if (!showEllipsis) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            if (currentPage <= 3) {
                pages.push(1, 2, 3, 4, '...', totalPages);
            } else if (currentPage >= totalPages - 2) {
                pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
            } else {
                pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
            }
        }

        return pages;
    };

    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-between px-6 py-4 bg-white border-t border-gray-200">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={clsx(
                        'p-2 rounded-lg transition-colors',
                        currentPage === 1
                            ? 'text-gray-400 cursor-not-allowed'
                            : 'text-gray-700 hover:bg-gray-100'
                    )}
                >
                    <ChevronLeft className="h-5 w-5" />
                </button>

                <div className="hidden sm:flex items-center gap-1">
                    {getPageNumbers().map((page, index) => (
                        <button
                            key={index}
                            onClick={() => typeof page === 'number' && onPageChange(page)}
                            disabled={typeof page === 'string'}
                            className={clsx(
                                'min-w-[40px] h-10 px-3 rounded-lg text-sm font-medium transition-colors',
                                page === currentPage
                                    ? 'bg-primary-600 text-white'
                                    : typeof page === 'string'
                                        ? 'text-gray-400 cursor-default'
                                        : 'text-gray-700 hover:bg-gray-100'
                            )}
                        >
                            {page}
                        </button>
                    ))}
                </div>

                <div className="sm:hidden text-sm text-gray-700">
                    Página {currentPage} de {totalPages}
                </div>

                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={clsx(
                        'p-2 rounded-lg transition-colors',
                        currentPage === totalPages
                            ? 'text-gray-400 cursor-not-allowed'
                            : 'text-gray-700 hover:bg-gray-100'
                    )}
                >
                    <ChevronRight className="h-5 w-5" />
                </button>
            </div>

            <div className="hidden md:block text-sm text-gray-600">
                Página {currentPage} de {totalPages}
            </div>
        </div>
    );
};