//If the value is a string that represents a valid price (a non-negative number with at most two decimal places), return true. Otherwise, return false.
export function isValidPrice(value) {
    // Check if the value is a string and not empty
    if (typeof value !== 'string' || value.trim() === '') {
        return false;
    }
        
    // Regular expression to match a non-negative number with at most two decimal places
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