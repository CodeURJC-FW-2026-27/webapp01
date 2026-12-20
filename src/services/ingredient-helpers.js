export function getDietaryLabels(ingredient) {
    // Example: lactoseIntolerancy=true and organic=true returns "Lactose intolerance, Organic".
    return [
            ingredient.lactoseIntolerancy === true && 'Lactose intolerance',
            ingredient.celiac === true && 'Celiac',
            ingredient.organic === true && 'Organic',
            ingredient.vegan === true && 'Vegan'
        ].filter(Boolean).join(', ');
};


export function newIngredient(name, req) {
    return {
        name,
        lactoseIntolerancy: req.body.lactoseIntolerancy === 'true',
        celiac: req.body.celiac === 'true',
        organic: req.body.organic === 'true',
        vegan: req.body.vegan === 'true'
    };
};