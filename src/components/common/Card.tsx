import type { ReactNode } from 'react';
import clsx from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    title?: string;
    subtitle?: string;
    footer?: ReactNode;
    className?: string;
    hoverable?: boolean;
}

export const Card = ({
    children,
    title,
    subtitle,
    footer,
    className,
    hoverable = false,
    ...props
}: CardProps) => {
    return (
        <div
            {...props}
            className={clsx(
                'card',
                hoverable && 'hover:shadow-md transition-shadow cursor-pointer',
                className
            )}
        >
            {(title || subtitle) && (
                <div className="px-6 py-4 border-b border-gray-200">
                    {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
                    {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
                </div>
            )}

            <div className="px-6 py-4">{children}</div>

            {footer && (
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
                    {footer}
                </div>
            )}
        </div>
    );
};