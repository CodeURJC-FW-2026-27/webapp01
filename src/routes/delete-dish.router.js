import express from 'express';
import fs from 'node:fs/promises';

import * as board from '../board.js';
import { removeImageUpload } from './images.router.js';
const router = express.Router();


router.post('/delete_dish', async (req, res) => {
    const dishId = req.query.dishId;
    if (req.body.confirmed === 'no') {
        return res.redirect(303, `/show_dish?dishId=${encodeURIComponent(dishId)}`);
    }
    if (req.body.confirmed !== 'yes') {
        return res.status(400).render('error', {
            errorMessage: 'Choose whether to continue with the operation.'
        });
    }

    try {
        const dish = await board.deletePost(dishId);
        if (!dish) {
            return res.status(404).render('error', {
                errorMessage: 'The dish could not be found or deleted.'
            });
        }
        if (dish.imageFilename) {
            await removeImageUpload(dish.imageFilename);
        }
        return res.redirect(303, '/');
    } catch (error) {
        console.error(error);
        return res.status(500).render('error', {
            errorMessage: 'A database or server error occurred while deleting the dish.'
        });
    }
});

export default router;