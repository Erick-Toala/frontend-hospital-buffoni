import type { ReactNode } from 'react';
import { FileQuestion } from 'lucide-react';

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
}

export const EmptyState = ({
    icon,
    title,
    description,
    action,
}: EmptyStateProps) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="text-gray-400 mb-4">
                {icon || <FileQuestion className="h-16 w-16" />}
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
            {description && (
                <p className="text-sm text-gray-600 text-center max-w-md mb-4">
                    {description}
                </p>
            )}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
};