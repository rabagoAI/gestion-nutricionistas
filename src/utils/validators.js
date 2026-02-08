// Email validation
export const validateEmail = (email) => {
    if (!email) return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Phone validation (Spanish format)
export const validatePhone = (phone) => {
    if (!phone) return false;
    const phoneRegex = /^[6-9]\d{8}$/;
    const cleaned = phone.replace(/\D/g, '');
    return phoneRegex.test(cleaned);
};

// Required field validation
export const validateRequired = (value) => {
    if (typeof value === 'string') {
        return value.trim().length > 0;
    }
    return value !== null && value !== undefined;
};

// Number validation
export const validateNumber = (value, min = null, max = null) => {
    const num = parseFloat(value);
    if (isNaN(num)) return false;
    if (min !== null && num < min) return false;
    if (max !== null && num > max) return false;
    return true;
};

// Weight validation (kg)
export const validateWeight = (weight) => {
    return validateNumber(weight, 20, 300);
};

// Height validation (cm)
export const validateHeight = (height) => {
    return validateNumber(height, 100, 250);
};

// Age validation
export const validateAge = (age) => {
    return validateNumber(age, 1, 120);
};

// Date validation
export const validateDate = (date) => {
    if (!date) return false;
    const dateObj = new Date(date);
    return dateObj instanceof Date && !isNaN(dateObj);
};

// Password validation (minimum 6 characters)
export const validatePassword = (password) => {
    return password && password.length >= 6;
};

// Form validation helper
export const validateForm = (fields, rules) => {
    const errors = {};

    Object.keys(rules).forEach(fieldName => {
        const value = fields[fieldName];
        const fieldRules = rules[fieldName];

        if (fieldRules.required && !validateRequired(value)) {
            errors[fieldName] = 'Este campo es obligatorio';
            return;
        }

        if (fieldRules.email && value && !validateEmail(value)) {
            errors[fieldName] = 'Email inválido';
            return;
        }

        if (fieldRules.phone && value && !validatePhone(value)) {
            errors[fieldName] = 'Teléfono inválido';
            return;
        }

        if (fieldRules.number && value && !validateNumber(value, fieldRules.min, fieldRules.max)) {
            errors[fieldName] = `Debe ser un número entre ${fieldRules.min || 0} y ${fieldRules.max || '∞'}`;
            return;
        }

        if (fieldRules.minLength && value && value.length < fieldRules.minLength) {
            errors[fieldName] = `Mínimo ${fieldRules.minLength} caracteres`;
            return;
        }

        if (fieldRules.maxLength && value && value.length > fieldRules.maxLength) {
            errors[fieldName] = `Máximo ${fieldRules.maxLength} caracteres`;
            return;
        }

        if (fieldRules.custom && !fieldRules.custom(value)) {
            errors[fieldName] = fieldRules.customMessage || 'Valor inválido';
            return;
        }
    });

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

// Example usage:
// const { isValid, errors } = validateForm(
//   { email: 'test@test.com', age: 25 },
//   { 
//     email: { required: true, email: true },
//     age: { required: true, number: true, min: 18, max: 100 }
//   }
// );
