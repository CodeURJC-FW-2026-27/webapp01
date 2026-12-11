import express from 'express';

import * as board from '../board.js';
import { renderConfirmation } from './route-helpers.js';

const router = express.Router();

router.post('/dish/:id/ingredient', async (req, res) => {
    const dishId = req.params.id;
    if (req.body.confirmed === 'no') {
        return res.redirect(303, `/show_dish?dishId=${encodeURIComponent(dishId)}`);
    }
    const ingredientName = typeof req.body.name === 'string' ? req.body.name.trim() : '';

    if (!ingredientName) {
        return res.status(400).render('error', { dishId, errorMessage: 'The ingredient name cannot be empty.' });
    }

    const dish = await board.getPost(dishId);
    if (!dish) {
        return res.status(404).render('error', { errorMessage: 'Dish not found.' });
    }

    const dishIngredients = Array.isArray(dish.ingredients) ? dish.ingredients : [];
    const ingredientExists = dishIngredients.some(ingredient =>
        ingredient.name.toLowerCase() === ingredientName.toLowerCase()
    );
    if (ingredientExists) {
        return res.status(400).render('error', { dishId, errorMessage: 'This ingredient already exists in the dish.' });
    }

    const newIngredient = {
        name: ingredientName,
        lactoseIntolerancy: req.body.lactoseIntolerancy === 'true',
        celiac: req.body.celiac === 'true',
        organic: req.body.organic === 'true',
        vegan: req.body.vegan === 'true'
    };

    if (req.body.confirmed !== 'yes') {
        return renderConfirmation(res, {
            title: `Add ${ingredientName}?`,
            message: 'Add this ingredient to the dish?',
            confirmUrl: `/dish/${encodeURIComponent(dishId)}/ingredient`,
            fields: [
                ['name', newIngredient.name],
                ['lactoseIntolerancy', String(newIngredient.lactoseIntolerancy)],
                ['celiac', String(newIngredient.celiac)],
                ['organic', String(newIngredient.organic)],
                ['vegan', String(newIngredient.vegan)]
            ]
        });
    }

    const success = await board.addIngredientDish(dishId, newIngredient);
    if (success) {
        return res.redirect(303, `/show_dish?dishId=${encodeURIComponent(dishId)}`);
    }
    return res.status(400).render('error', {
        dishId,
        errorMessage: 'The ingredient could not be added to the dish.'
    });
});

router.get('/dish/:id/ingredient/delete', async (req, res) => {
    const dishId = req.params.id;
    const ingredientName = req.query.name;
    try {
        const dish = await board.getPost(dishId);
        if (!dish || !dish.ingredients?.some(ingredient => ingredient.name === ingredientName)) {
            return res.status(404).render('error', {
                dishId,
                errorMessage: 'The ingredient could not be found in this dish.'
            });
        }

        return renderConfirmation(res, {
            title: `Remove ${ingredientName}?`,
            message: 'This will remove the ingredient from the dish.',
            confirmUrl: `/dish/${encodeURIComponent(dishId)}/ingredient/delete?name=${encodeURIComponent(ingredientName)}`
        });
    } catch (error) {
        console.error(error);
        return res.status(500).render('error', {
            dishId,
            errorMessage: 'A database error occurred while deleting the ingredient.'
        });
    }
});

router.post('/dish/:id/ingredient/delete', async (req, res) => {
    const dishId = req.params.id;
    const ingredientName = req.query.name;
    if (req.body.confirmed === 'no') {
        return res.redirect(303, `/show_dish?dishId=${encodeURIComponent(dishId)}`);
    }
    if (req.body.confirmed !== 'yes') {
        return res.status(400).render('error', {
            dishId,
            errorMessage: 'Choose whether to continue with the operation.'
        });
    }

    try {
        const success = await board.deleteIngredientDish(dishId, ingredientName);
        if (!success) {
            return res.status(404).render('error', {
                dishId,
                errorMessage: 'The ingredient could not be found or deleted from the dish.'
            });
        }
        return res.redirect(303, `/show_dish?dishId=${encodeURIComponent(dishId)}`);
    } catch (error) {
        console.error(error);
        return res.status(500).render('error', {
            dishId,
            errorMessage: 'A database error occurred while deleting the ingredient.'
        });
    }
});

router.get('/dish/:id/ingredient/edit', async (req, res) => {
    const dishId = req.params.id;
    const ingredientName = req.query.name;
    let dish;
    try {
        dish = await board.getPost(dishId);
    } catch (error) {
        console.error(error);
        return res.status(500).render('error', {
            dishId,
            errorMessage: 'A database error occurred while loading the ingredient.'
        });
    }

    if (!dish) {
        return res.status(404).render('error', { errorMessage: 'Dish not found.' });
    }

    const ingredient = dish.ingredients?.find(item => item.name === ingredientName);
    if (!ingredient) {
        return res.status(404).render('error', { dishId, errorMessage: 'Ingredient not found in this dish.' });
    }

    return res.render('edit_ingredients', {
        dishId,
        ingredient,
        oldName: ingredient.name
    });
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