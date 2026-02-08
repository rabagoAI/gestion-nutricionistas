import { format, formatDistance, formatRelative, parseISO, isValid } from 'date-fns';
import { es } from 'date-fns/locale';

// Format date to readable string
export const formatDate = (date, formatStr = 'dd/MM/yyyy') => {
    if (!date) return '';
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return isValid(dateObj) ? format(dateObj, formatStr, { locale: es }) : '';
    } catch (error) {
        console.error('Error formatting date:', error);
        return '';
    }
};

// Format date and time
export const formatDateTime = (date) => {
    return formatDate(date, 'dd/MM/yyyy HH:mm');
};

// Format relative time (e.g., "hace 2 días")
export const formatRelativeTime = (date) => {
    if (!date) return '';
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return isValid(dateObj) ? formatDistance(dateObj, new Date(), { addSuffix: true, locale: es }) : '';
    } catch (error) {
        console.error('Error formatting relative time:', error);
        return '';
    }
};

// Format weight (kg)
export const formatWeight = (weight) => {
    if (weight === null || weight === undefined) return '';
    return `${parseFloat(weight).toFixed(1)} kg`;
};

// Format IMC
export const formatIMC = (imc) => {
    if (imc === null || imc === undefined) return '';
    return parseFloat(imc).toFixed(1);
};

// Calculate IMC
export const calculateIMC = (weight, height) => {
    if (!weight || !height || height === 0) return null;
    const heightInMeters = height / 100;
    return weight / (heightInMeters * heightInMeters);
};

// Get IMC category
export const getIMCCategory = (imc) => {
    if (!imc) return '';
    if (imc < 18.5) return 'Bajo peso';
    if (imc < 25) return 'Normal';
    if (imc < 30) return 'Sobrepeso';
    return 'Obesidad';
};

// Get IMC color
export const getIMCColor = (imc) => {
    if (!imc) return 'gray';
    if (imc < 18.5) return 'blue';
    if (imc < 25) return 'green';
    if (imc < 30) return 'yellow';
    return 'red';
};

// Format phone number
export const formatPhone = (phone) => {
    if (!phone) return '';
    // Remove all non-digits
    const cleaned = phone.replace(/\D/g, '');
    // Format as XXX XXX XXX
    if (cleaned.length === 9) {
        return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
    }
    return phone;
};

// Format currency
export const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return '';
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'EUR'
    }).format(amount);
};

// Capitalize first letter
export const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// Get initials from name
export const getInitials = (name) => {
    if (!name) return '';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

// Truncate text
export const truncate = (text, maxLength = 50) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
};

// Format percentage
export const formatPercentage = (value) => {
    if (value === null || value === undefined) return '';
    return `${parseFloat(value).toFixed(1)}%`;
};

// Calculate weight progress percentage
export const calculateWeightProgress = (initialWeight, currentWeight, goalWeight) => {
    if (!initialWeight || !currentWeight || !goalWeight) return 0;
    const totalToLose = initialWeight - goalWeight;
    const lostSoFar = initialWeight - currentWeight;
    if (totalToLose === 0) return 0;
    return (lostSoFar / totalToLose) * 100;
};
