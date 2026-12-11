import express from 'express';
import path from 'node:path';

import * as board from '../board.js';
import { getMenuCategories, UPLOADS_FOLDER_NAME } from '../load_data.js';
import { PENDING_UPLOADS_FOLDER_NAME } from './route-helpers.js';

const router = express.Router();

router.get('/', async (req, res) => {
    const { dishes, pagination } = await board.getPaginatedDishes(req.query.page);

    res.render('index', {
        isHome: true,
        dishes,
        pagination,
        categories: getMenuCategories()
    });
});

async function renderFilteredDishes(res, filteredDishes, requestedPage, pageUrl, activeCategory) {
    const { dishes, pagination } = await board.getPaginatedDishes(requestedPage, filteredDishes, pageUrl);

    res.render('index', {
        dishes,
        pagination,
        categories: getMenuCategories(activeCategory)
    });
}

async function renderSearchResults(res, searchTerm, requestedPage) {
    const filteredDishes = await board.getElementsByName(searchTerm);
    const pageUrl = page => `/index/buscar?fragmentoBusqueda=${encodeURIComponent(searchTerm)}&page=${page}#menu`;
    await renderFilteredDishes(res, filteredDishes, requestedPage, pageUrl);
}

router.get('/index', async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const filteredDishes = await board.getElementsByCategory(category);
    const pageUrl = page => `/index?category=${encodeURIComponent(category)}&page=${page}#menu`;
    await renderFilteredDishes(res, filteredDishes, req.query.page, pageUrl, category);
});

router.post('/index/buscar', async (req, res) => {
    const searchTerm = typeof req.body.fragmentoBusqueda === 'string'
        ? req.body.fragmentoBusqueda
        : '';

    if (searchTerm.trim() === '') {
        const { dishes, pagination } = await board.getPaginatedDishes(req.query.page);
        return res.render('index', {
            isHome: true,
            dishes,
            pagination,
            categories: getMenuCategories()
        });
    }

    await renderSearchResults(res, searchTerm, req.query.page);
});

router.get('/index/buscar', async (req, res) => {
    const searchTerm = typeof req.query.fragmentoBusqueda === 'string'
        ? req.query.fragmentoBusqueda
        : '';

    if (searchTerm.trim() === '') {
        const { dishes, pagination } = await board.getPaginatedDishes(req.query.page);
        return res.render('index', {
            isHome: true,
            dishes,
            pagination,
            categories: getMenuCategories()
        });
    }

    await renderSearchResults(res, searchTerm, req.query.page);
});

router.get('/about', async (req, res) => {
    res.render('about', { isAbout: true, showNewDish: true });
});

router.get('/reserve', async (req, res) => {
    res.render('store', { isReserve: true, showNewDish: true });
});

router.get('/show_dish', async (req, res) => {
    const dishId = req.query.dishId;
    const dish = await board.getPost(dishId);
    const dishIngredients = Array.isArray(dish?.ingredients) ? dish.ingredients : [];
    const ingredients = dishIngredients.map(ingredient => {
        const dietaryLabels = [
            ingredient.lactoseIntolerancy === true && 'Lactose intolerance',
            ingredient.celiac === true && 'Celiac',
            ingredient.organic === true && 'Organic',
            ingredient.vegan === true && 'Vegan'
        ].filter(Boolean).join(', ');

        return { ...ingredient, dishId, dietaryLabels };
    });
    const dietaryProperties = [
        ['lactoseIntolerancy', 'Lactose intolerance'],
        ['celiac', 'Celiac'],
        ['organic', 'Organic'],
        ['vegan', 'Vegan']
    ];
    const dietaryLabels = dietaryProperties
        .filter(([property]) => dishIngredients.some(ingredient => ingredient[property] === true))
        .map(([, label]) => label);

    res.render('dish_detail', {
        showNewDish: false,
        dish: { ...dish, ingredients, dietaryLabels, hasDietaryLabels: dietaryLabels.length > 0 }
    });
});

router.get('/image/:id', async (req, res) => {
    const post = await board.getPost(req.params.id);
    if (!post?.imageFilename) {
        return res.sendStatus(404);
    }

    return res.sendFile(post.imageFilename, {
        root: path.resolve(UPLOADS_FOLDER_NAME)
    });
});

router.get('/pending-image/:filename', (req, res) => {
    const filename = req.params.filename;
    if (path.basename(filename) !== filename) {
        return res.status(404).render('error', {
            errorMessage: 'The requested image could not be found.'
        });
    }

    return res.sendFile(filename, {
        root: path.resolve(PENDING_UPLOADS_FOLDER_NAME)
    });
});

export default router;