// INR currency formatting utilities

export const formatINR = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
};

export const formatINRRange = (min: number, max: number): string => {
    if (min === max) return formatINR(min);
    return `${formatINR(min)} – ${formatINR(max)}`;
};

export const formatINRShort = (amount: number): string => {
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`;
    return `₹${Math.round(amount)}`;
};
