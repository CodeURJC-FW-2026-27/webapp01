import express from 'express';
import path from 'node:path';

import * as board from '../board.js';
import { getMenuCategories } from '../services/menu-categories.js';
import { UPLOADS_FOLDER_NAME } from '../services/load_initdata.js';
import { PENDING_UPLOADS_FOLDER_NAME } from './route-helpers.js';

const router = express.Router();

async function renderIndex(res, typefilter) {
  
}

router.get('/', async (req, res) =>{
    const {dishes} = await board.getDishesPage();
    res.render('index', {
        isHome: true,
        dishes,
        typefilter: '',
        categories: getMenuCategories()
    });
});

router.get('/categoryFilter', async (req, res) => {
    // Validate the category query parameter
    if(typeof req.query.category !== 'string' || req.query.category.trim() === ''){
        return res.status(400).render('error', {
            errorMessage: 'Category filter is missing or invalid.'
        });
    }

    const category = req.query.category;
    const {dishes} = await board.getDishesPage(category);

    res.render('index', {
        isHome: true,
        dishes,
        typefilter: 'categoryFilter',
        categories: getMenuCategories(category),
    });
});

//JAVI CREO QUE ESTO NO SE UTILIZA PARA NADA SI ES ASI BORRARLO
router.post('/nameFilter', async (req, res) => {
    // Validate the search term from the request body
    const searchTerm = typeof req.body.fragmentoBusqueda === 'string'
        ? req.body.fragmentoBusqueda
        : '';

    if (searchTerm.trim() === '') {  
            alert("You need to introduce the name of the dish to filter");
    } else{
        const {dishes} = await board.getDishesPage(searchTerm);

        res.render('index', {
            isHome: true,
            dishes,
            typefilter: 'nameFilter',
            categories: getMenuCategories(),
        });
   } 
});


router.get('/nameFilter', async (req, res) => {
       // Validate the search term from the request body
    const searchTerm = typeof req.query.fragmentoBusqueda === 'string'
        ? req.query.fragmentoBusqueda
        : '';

    if (searchTerm.trim() === '') {  
            alert("You need to introduce the name of the dish to filter");
    } else{
        const {dishes} = await board.getDishesPage(searchTerm);

        res.render('index', {
            isHome: true,
            dishes,
            typefilter: 'nameFilter',
            categories: getMenuCategories(),
        });
   } 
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