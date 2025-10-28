import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Formatear fecha a formato legible
 */
export const formatDate = (date: string | Date, formatStr: string = 'dd/MM/yyyy'): string => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return format(dateObj, formatStr, { locale: es });
    } catch (error) {
        return 'Fecha inválida';
    }
};

/**
 * Formatear fecha y hora
 */
export const formatDateTime = (date: string | Date): string => {
    return formatDate(date, 'dd/MM/yyyy HH:mm');
};

/**
 * Obtener clasificación de IMC
 */
export const getIMCClassification = (imc: number): string => {
    if (imc < 18.5) return 'Bajo peso';
    if (imc < 25) return 'Peso normal';
    if (imc < 30) return 'Sobrepeso';
    if (imc < 35) return 'Obesidad I';
    if (imc < 40) return 'Obesidad II';
    return 'Obesidad III';
};

/**
 * Obtener color para clasificación de IMC
 */
export const getIMCColor = (imc: number): string => {
    if (imc < 18.5) return 'text-yellow-600';
    if (imc < 25) return 'text-green-600';
    if (imc < 30) return 'text-orange-600';
    return 'text-red-600';
};

/**
 * Formatear número con decimales
 */
export const formatNumber = (num: number, decimals: number = 2): string => {
    return num.toFixed(decimals);
};