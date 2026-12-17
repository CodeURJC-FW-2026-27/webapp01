import express from 'express';

import createDishRouter from './routes/create-dish.router.js';
import deleteDishRouter from './routes/delete-dish.router.js';
import editDishRouter from './routes/edit-dish.router.js';
import imagesRouter from './routes/images.router.js';
import ingredientRouter from './routes/ingredient.router.js';
import menuRouter from './routes/menu.router.js';
import scrollServiceRouter from './services/scrollService.js';

const router = express.Router();

router.use(menuRouter);
router.use(imagesRouter);
router.use(scrollServiceRouter);
router.use(createDishRouter);
router.use(editDishRouter);
router.use(deleteDishRouter);
router.use(ingredientRouter);

export default router;