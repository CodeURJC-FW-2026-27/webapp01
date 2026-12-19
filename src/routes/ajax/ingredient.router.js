import express from 'express';

import * as board from '../../board.js';

const router = express.Router();

router.post('/delete_dish_ingredient/:id', async (req, res) => {
    const dishId = req.params.id;
    const ingredientName = req.query.name;

    try { // We add a try catch in case the error doesn't come from deleting the ingredient, but instead from board functions.
       
        const dish = await board.getPost(dishId);
        if (!dish || !dish.ingredients?.some(ingredient => ingredient.name === ingredientName)) {
            return res.status(400).json( { errors: { reason: "This ingredient couldn't be found on the dish"} });
        }
       
        const success = await board.deleteIngredientDish(dishId, ingredientName);
        if (!success) {
            return res.status(400).json({ errors: { reason: "The ingredient couldn't be deleted from the dish." } });
        }
        return res.sendStatus(204); // Returns a 204 No Content status code to indicate successful deletion without returning any content.
    } catch (error) {
        console.error(error);
        return res.status(500).json({ errors: { reason: 'A database error occurred while deleting the ingredient.' } });

    }
});

export default router;