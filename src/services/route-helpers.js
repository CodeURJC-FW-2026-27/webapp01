export function isValidPrice(value) {
    if (typeof value !== 'string' || value.trim() === '') {
        return false;
    }
        
    const pricePattern = /^\d+(?:\.\d{1,2})?$/;
    if (!pricePattern.test(value)) {
        return false;
    }
    
    const numericValue = Number(value);
    return Number.isFinite(numericValue);
}

export function isValidReview(value) {
    if (typeof value !== 'string' || !/^\d+(?:\.\d)?$/.test(value.trim())) {
        return false;
    }

    const numericValue = Number(value);
    return Number.isFinite(numericValue) && numericValue >= 0 && numericValue <= 5;
}