import express from 'express';

import * as board from '../board.js';
import { getMenuCategories } from '../services/menu-categories.js';

const router = express.Router();

async function renderIndex(res, typefilter) {
  
}

router.get('/', async (req, res) =>{
    const {dishes} = await board.getDishesPage();
    res.render('index', {
        isHome: true,
        dishes,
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
        categories: getMenuCategories(category)
    });
});


router.get('/nameFilter', async (req, res) => {
       // Validate the search term from the request body
    const searchTerm = typeof req.query.searchTerm === 'string'
        ? req.query.searchTerm
        : '';

    if (searchTerm.trim() !== '') {  
        const {dishes} = await board.getDishesPage(searchTerm);

        res.render('index', {
            isHome: true,
            dishes,
            searchTerm,
            categories: getMenuCategories()
        });
   } else {
        // If the search term is empty, redirect to the home page or render an error message
        res.redirect('/#menu');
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

export default router;