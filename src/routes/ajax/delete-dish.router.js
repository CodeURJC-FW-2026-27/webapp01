import express from 'express';

import * as board from '../../board.js';
import { removeImageUpload } from '../images.router.js';

const router = express.Router();


router.post('/delete_dish', async (req, res) => {

    const dishId = req.query.dishId;

    try {
        const dish = await board.deletePost(dishId);
        if (!dish) {
            return res.status(500).json({ errors: { reason: "The selected dish couldn't be found" } });
        }
        if (dish.imageFilename) {
            await removeImageUpload(dish.imageFilename);
        }
        return res.sendStatus(204);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ errors: { reason: "A database error occurred while deleting the ingredient." } });
    }
});

export default router;