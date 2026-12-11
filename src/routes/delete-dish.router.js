import express from 'express';
import fs from 'node:fs/promises';

import * as board from '../board.js';
import { UPLOADS_FOLDER_NAME } from '../services/load_initdata.js';
import { renderConfirmation } from './route-helpers.js';

const router = express.Router();

router.get('/delete_dish', async (req, res) => {
    const dishId = req.query.dishId;
    try {
        const dish = await board.getPost(dishId);
        if (!dish) {
            return res.status(404).render('error', {
                errorMessage: 'The dish could not be found.'
            });
        }

        return renderConfirmation(res, {
            title: `Delete ${dish.name}?`,
            message: 'This will permanently remove the dish from the menu.',
            confirmUrl: `/delete_dish?dishId=${encodeURIComponent(dishId)}`
        });
    } catch (error) {
        console.error(error);
        return res.status(500).render('error', {
            errorMessage: 'A database error occurred while loading the dish.'
        });
    }
});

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
            await fs.rm(UPLOADS_FOLDER_NAME + '/' + dish.imageFilename, { force: true });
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