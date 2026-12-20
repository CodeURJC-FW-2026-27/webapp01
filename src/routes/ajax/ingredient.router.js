import express from 'express';

import * as board from '../../board.js';

import * as ingredientHelpers from '../../services/ingredient-helpers.js';

const router = express.Router();


// Create new ingredient
router.post('/new_dish_ingredient/:id', async (req, res) => {
    const dishId = req.params.id;
    const ingredientName = typeof req.body.name === 'string' ? req.body.name.trim() : '';

    if (!ingredientName) {
        return res.status(400).json({ errors: { name: "Ingredient name can't be empty." } });
    }

    try { // We add a try catch in case the error doesn't come from the form, but instead from board functions.
        const dish = await board.getPost(dishId);
        if (!dish) {
            return res.status(404).json({ errors: { reason: 'Dish not found.' } });
        }

        const dishIngredients = Array.isArray(dish.ingredients) ? dish.ingredients : [];
        const ingredientExists = dishIngredients.some(ingredient =>
            ingredient.name.toLowerCase() === ingredientName.toLowerCase()
        );
        if (ingredientExists) {
            return res.status(400).json({ errors: { name: 'This ingredient already exists in the dish.' } });
        }

        const newIngredient = ingredientHelpers.newIngredient(ingredientName, req);

        const success = await board.addIngredientDish(dishId, newIngredient);
        if (!success) {
            return res.status(400).json({ errors: { reason: "The ingredient couldn't be added to the dish." } });
        }
        else {
            const updatedDish = await board.getPost(dishId);  // We get the updated dish and it's ingredients to renderize the new list of ingredients
            // Each ingredient keeps its existing fields and gains its labels, for example:
            // { name: 'Leche', lactoseIntolerancy: true, dietaryLabels: 'Lactose intolerance' }
            const newDishIngredients = updatedDish.ingredients.map(ingredient => ({
                ...ingredient,
                dietaryLabels: ingredientHelpers.getDietaryLabels(ingredient)
            }));

            return res.render("dish_ingredients", { dish: { ingredients: newDishIngredients, _id: dishId } });
        };

    } catch (error) {
        console.error(error);
        return res.status(500).json({ errors: { reason: 'A database error occurred while adding the ingredient.' } });
    };
});


// Delete ingredient
router.post('/delete_dish_ingredient/:id', async (req, res) => {
    const dishId = req.params.id;
    const ingredientName = req.query.name;

    try { // We add a try catch in case the error doesn't come from deleting the ingredient, but instead from board functions.

        const dish = await board.getPost(dishId);
        const ingredient = dish.ingredients?.some(ingredient => ingredient.name === ingredientName);

        if (!dish || !ingredient) {
            return res.status(400).json({ errors: { reason: "This ingredient couldn't be found on the dish" } });
        }

        const success = await board.deleteIngredientDish(dishId, ingredientName);
        if (!success) {
            return res.status(400).json({ errors: { reason: "The ingredient couldn't be deleted from the dish." } });
        }
        return res.sendStatus(204); // We return a 204 No Content status code to indicate successful deletion without returning any content.
    } catch (error) {
        console.error(error);
        return res.status(500).json({ errors: { reason: "A database error occurred while deleting the ingredient." } });

    }
});


// Edit ingredient render form
router.get('/edit_dish_ingredient/:id', async (req, res) => {
    const dishId = req.params.id;
    const ingredientName = req.query.name;

    try {
        const dish = await board.getPost(dishId);
        const ingredient = dish?.ingredients?.find(ingredient => ingredient.name === ingredientName);

        if (!dish || !ingredient) {
            return res.status(500).json({ errors: { reason: "This ingredient couldn't be found on the dish" } });
        }

        return res.render('edit_ingredients', {
            dishId,
            ingredient,
            oldName: ingredient.name
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ errors: { reason: "A database error occurred while deleting the ingredient." } });
    };
});


// Edit ingredient
router.post('/edit_dish_ingredient/:id', async (req, res) => {
    const dishId = req.params.id;
    const oldName = req.body.oldName;
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const updatedIngredient = ingredientHelpers.newIngredient(name, req);

    if (!oldName || !name) {
        return res.status(400).json({ errors: { name: 'The ingredient name cannot be empty.' } });
    }

    try {
        const success = await board.updateIngredientDish(dishId, oldName, updatedIngredient);

        if (!success) {
            return res.status(404).json({ errors: { reason: 'The ingredient could not be found or updated.' } });
        }

        return res.json({ dishId });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ errors: { reason: 'A database error occurred while updating the ingredient.' } });
    }
});




export default router;