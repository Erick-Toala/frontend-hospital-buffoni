
/**
 * Validar cédula ecuatoriana (10 dígitos)
 */
export const validateCedula = (cedula: string): boolean => {
    if (!/^\d{10}$/.test(cedula)) return false;

    const digits = cedula.split('').map(Number);
    const provinceCode = parseInt(cedula.substring(0, 2));

    if (provinceCode < 1 || provinceCode > 24) return false;

    const coefficients = [2, 1, 2, 1, 2, 1, 2, 1, 2];
    let sum = 0;

    for (let i = 0; i < 9; i++) {
        let value = digits[i] * coefficients[i];
        if (value >= 10) value -= 9;
        sum += value;
    }

    const verifier = sum % 10 === 0 ? 0 : 10 - (sum % 10);
    return verifier === digits[9];
};

/**
 * Validar email
 */
export const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};