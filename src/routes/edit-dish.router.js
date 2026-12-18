import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';

import * as board from '../board.js';
import { UPLOADS_FOLDER_NAME } from '../services/load_initdata.js';
import { editUpload, PENDING_UPLOADS_FOLDER_NAME, removeAllPendingImages, removeImagePending } from './images.router.js';
import {
    isValidPrice,
    getDishFormFields,
    renderConfirmation
} from './route-helpers.js';

const router = express.Router();

router.get('/edit_dish', async (req, res) => {
    const dishId = req.query.dishId;
    let dish;
    try {
        dish = await board.getPost(dishId);
    } catch (error) {
        console.error(error);
        return res.status(500).render('error', {
            errorMessage: 'A database error occurred while loading the dish.'
        });
    }

    if (!dish) return res.status(404).render('error', { errorMessage: 'Dish not found.' });

    return res.render('edit_dish', {
        dish,
        showNewDish: false,
        isBreakfast: dish.typeOfMeal === 'Desserts',
        isDrinks: dish.typeOfMeal === 'Drinks',
        isMainCourse: dish.typeOfMeal === 'Main Courses',
        isSideDish: dish.typeOfMeal === 'Side Dishes',
        isTonio: dish.chef === 'Tonio Trussardi',
        isJoestar: dish.chef === 'Joestar Giovanna',
        isBruno: dish.chef === 'Bruno Bucciarati',
        isGioGio: dish.chef === 'Gio-Gio Gourmand',
        isBrando: dish.chef === "Brando d'Abruzzo",
        isCiocolata: dish.chef === 'Ciocolata Sorbett'
    });
});

router.post('/edit_dish/:id', editUpload.single('newdishImage'), async (req, res) => {
    const dishId = req.params.id;
    const name = typeof req.body.newdishName === 'string' ? req.body.newdishName.trim() : '';
    const numberPrice = isValidPrice(req.body.newdishPrice) ? Number(req.body.newdishPrice) : NaN;  //Mirar luego como se tiene que poner 
    const previousStagedImage = typeof req.body.stagedImage === 'string' ? req.body.stagedImage : '';
    const stagedImage = req.file?.filename || previousStagedImage;
    if (req.file && previousStagedImage && previousStagedImage !== req.file.filename) {
        await removeImagePending(previousStagedImage);
    }

    if (req.body.confirmed === 'no') {
        let currentDish;
        try {
            currentDish = await board.getPost(dishId);
        } catch (error) {
            console.error(error);
            return res.status(500).render('error', { errorMessage: 'A database error occurred while loading the dish.' });
        }
        if (!currentDish) return res.status(404).render('error', { errorMessage: 'Dish not found.' });

        const formDish = {
            _id: dishId,
            name: req.body.newdishName,
            healingProperties: req.body.newdishHealingProperties,
            dishDescription: req.body.newdishDescription,
            typeOfMeal: req.body.newdishTypeofmeal,
            chef: req.body.newdishChef,
            foodCriticReview: req.body.newdishReview,
            price: req.body.newdishPrice
        };
        
        return res.render('edit_dish', {
            dish: formDish,
            showNewDish: false, //>headerMenu variable for button visibility
            stagedImage,
            isBreakfast: formDish.typeOfMeal === 'Desserts',
            isDrinks: formDish.typeOfMeal === 'Drinks',
            isMainCourse: formDish.typeOfMeal === 'Main Courses',
            isSideDish: formDish.typeOfMeal === 'Side Dishes',
            isTonio: formDish.chef === 'Tonio Trussardi',
            isJoestar: formDish.chef === 'Joestar Giovanna',
            isBruno: formDish.chef === 'Bruno Bucciarati',
            isGioGio: formDish.chef === 'Gio-Gio Gourmand',
            isBrando: formDish.chef === "Brando d'Abruzzo",
            isCiocolata: formDish.chef === 'Ciocolata Sorbett'
        });
    }

    if (!name) {
        await removeImagePending(stagedImage);
        return res.status(400).render('error', {
            errorMessage: 'The dish name cannot be empty.',
            returnFormUrl: `/edit_dish?dishId=${encodeURIComponent(dishId)}`,
            returnFormFields: getDishFormFields(req.body)
        });
    }
    if (!Number.isFinite(numberPrice) || numberPrice < 0 || numberPrice > 1000) {
        await removeImagePending(stagedImage);
        return res.status(400).render('error', {
            errorMessage: 'The price must be between 0 and 1000, with at most two decimal places.',
            returnFormUrl: `/edit_dish?dishId=${encodeURIComponent(dishId)}`,
            returnFormFields: getDishFormFields(req.body)
        });
    }

    let currentDish;
    try {
        currentDish = await board.getPost(dishId);
    } catch (error) {
        console.error(error);
        await removeImagePending(stagedImage);
        return res.status(500).render('error', {
            errorMessage: 'A database error occurred while loading the dish for editing.'
        });
    }

    if (!currentDish) {
        await removeImagePending(stagedImage);
        return res.status(404).render('error', { errorMessage: 'Dish not found.' });
    }

    const allDishes = await board.getPosts();
    const dishExists = allDishes.some(dish =>
        dish._id.toString() !== dishId &&
        typeof dish.name === 'string' &&
        dish.name.trim().toLowerCase() === name.toLowerCase()
    );
    if (dishExists) {
        await removeImagePending(stagedImage);
        return res.status(400).render('error', {
            errorMessage: 'A dish with this name already exists.',
            returnFormUrl: `/edit_dish?dishId=${encodeURIComponent(dishId)}`,
            returnFormFields: getDishFormFields(req.body)
        });
    }

    const updatedDish = {
        name,
        healingProperties: req.body.newdishHealingProperties,
        dishDescription: req.body.newdishDescription,
        typeOfMeal: req.body.newdishTypeofmeal,
        chef: req.body.newdishChef,
        foodCriticReview: req.body.newdishReview,
        price: numberPrice,
        imageFilename: stagedImage || currentDish.imageFilename
    };

    if (req.body.confirmed !== 'yes') {
        return renderConfirmation(res, {
            title: `Save changes to ${name}?`,
            message: 'Update this dish with the submitted details?',
            confirmUrl: `/edit_dish/${encodeURIComponent(dishId)}`,
            fields: [
                ['newdishName', name],
                ['newdishHealingProperties', req.body.newdishHealingProperties || ''],
                ['newdishDescription', req.body.newdishDescription || ''],
                ['newdishTypeofmeal', req.body.newdishTypeofmeal || ''],
                ['newdishChef', req.body.newdishChef || ''],
                ['newdishReview', req.body.newdishReview || ''],
                ['newdishPrice', String(numberPrice)],
                ['stagedImage', stagedImage]
            ]
        });
    }

    if (stagedImage) {
        if (path.basename(stagedImage) !== stagedImage) {
            return res.status(400).render('error', {
                errorMessage: 'The uploaded image is invalid.',
                returnFormUrl: `/edit_dish?dishId=${encodeURIComponent(dishId)}`,
                returnFormFields: getDishFormFields(req.body)
            });
        }
        try {
            await fs.access(path.join(PENDING_UPLOADS_FOLDER_NAME, stagedImage));
            await fs.rename(
                path.join(PENDING_UPLOADS_FOLDER_NAME, stagedImage),
                path.join(UPLOADS_FOLDER_NAME, stagedImage)
            );
        } catch (error) {
            console.error(error);
            return res.status(400).render('error', {
                errorMessage: 'The uploaded image is no longer available. Please try again.',
                returnFormUrl: `/edit_dish?dishId=${encodeURIComponent(dishId)}`,
                returnFormFields: getDishFormFields(req.body)
            });
        }
    }

    let success;
    try {
        success = await board.updateDish(dishId, updatedDish);
    } catch (error) {
        console.error(error);
        if (stagedImage) await fs.rm(path.join(UPLOADS_FOLDER_NAME, stagedImage), { force: true });
        return res.status(500).render('error', {
            errorMessage: 'A database error occurred while updating the dish.',
            returnFormUrl: `/edit_dish?dishId=${encodeURIComponent(dishId)}`,
            returnFormFields: getDishFormFields(req.body)
        });
    }

    if (!success) {
        if (stagedImage) await fs.rm(path.join(UPLOADS_FOLDER_NAME, stagedImage), { force: true });
        return res.status(400).render('error', {
            errorMessage: 'The dish could not be updated.',
            returnFormUrl: `/edit_dish?dishId=${encodeURIComponent(dishId)}`,
            returnFormFields: getDishFormFields(req.body)
        });
    }

    if (stagedImage && currentDish.imageFilename && currentDish.imageFilename !== stagedImage) {
        await fs.rm(path.join(UPLOADS_FOLDER_NAME, currentDish.imageFilename), { force: true });
    }
    await removeAllPendingImages();
    return res.redirect(303, `/show_dish?dishId=${encodeURIComponent(dishId)}`);
});

export default router;