import express from 'express';

import * as board from '../board.js';
import { renderConfirmation } from './route-helpers.js';

const router = express.Router();

router.post('/dish/:id/ingredient', async (req, res) => {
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

        const newIngredient = {
            name: ingredientName,
            lactoseIntolerancy: req.body.lactoseIntolerancy === 'true',
            celiac: req.body.celiac === 'true',
            organic: req.body.organic === 'true',
            vegan: req.body.vegan === 'true'
        };

        const success = await board.addIngredientDish(dishId, newIngredient);
        if (!success) {
            return res.status(400).json({ errors: { reason: "The ingredient couldn't be added to the dish." } });
        }
        else {
            return res.status(201).json({ ingredient: newIngredient });
        };

    } catch (error) {
        console.error(error);
        return res.status(500).json({ errors: { reason: 'A database error occurred while adding the ingredient.' } });
    };
});

router.post('/dish/:id/ingredient/edit', async (req, res) => {
    const dishId = req.params.id;
    const oldName = req.body.oldName;
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const updatedIngredient = {
        name,
        lactoseIntolerancy: req.body.lactoseIntolerancy === 'true',
        celiac: req.body.celiac === 'true',
        organic: req.body.organic === 'true',
        vegan: req.body.vegan === 'true'
    };

    if (req.body.confirmed === 'no') {
        return res.render('edit_ingredients', { dishId, oldName, ingredient: updatedIngredient });
    }
    if (!oldName || !name) {
        return res.status(400).render('error', { dishId, errorMessage: 'The ingredient name cannot be empty.' });
    }

    if (req.body.confirmed !== 'yes') {
        return renderConfirmation(res, {
            title: `Save changes to ${name}?`,
            message: 'Update this ingredient in the dish?',
            confirmUrl: `/dish/${encodeURIComponent(dishId)}/ingredient/edit`,
            fields: [
                ['oldName', oldName],
                ['name', updatedIngredient.name],
                ['lactoseIntolerancy', String(updatedIngredient.lactoseIntolerancy)],
                ['celiac', String(updatedIngredient.celiac)],
                ['organic', String(updatedIngredient.organic)],
                ['vegan', String(updatedIngredient.vegan)]
            ]
        });
    }

    let success;
    try {
        success = await board.updateIngredientDish(dishId, oldName, updatedIngredient);
    } catch (error) {
        console.error(error);
        return res.status(500).render('error', {
            dishId,
            errorMessage: 'A database error occurred while updating the ingredient.'
        });
    }
    if (!success) {
        return res.status(404).render('error', {
            dishId,
            errorMessage: 'The ingredient could not be found or updated.'
        });
    }

    return res.redirect(303, `/show_dish?dishId=${encodeURIComponent(dishId)}`);
});

export default router;