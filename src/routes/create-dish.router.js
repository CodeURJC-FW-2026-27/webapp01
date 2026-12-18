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
import { error } from 'node:console';

const router = express.Router();


router.get('/new_dish', (req, res) => {
    res.render('new_dish', { showNewDish: false });
});

router.post('/new_dish', editUpload.single('newdishImage'), async (req, res) => {
    console.log("ENTRA AL SERVER");


    //The object response does NOT include the image error. @Alvaro
    const response = {
        nameError: '',
        healingPropertiesError: '',
        typeOfMealError: '',
        chefError: '',
        foodCriticReviewError: '',
        dishPriceError: '',
        descriptionError: '',
    }
    let errorFlag = false;


    const stagedImage = req.file?.filename || (typeof req.body.stagedImage === 'string' ? req.body.stagedImage : '');

    // const errorPage = async (status, errorMessage) => {
    //     await removeImagePending(stagedImage);
    //     return res.status(status).render('error', {
    //         errorMessage,
    //         returnFormUrl: '/new_dish',
    //         returnFormFields: getDishFormFields(req.body)
    //     });
    // };


    const name = typeof req.body.newdishName === 'string' ? req.body.newdishName.trim() : '';
    const healingProperties = typeof req.body.newdishHealingProperties === 'string' ? req.body.newdishHealingProperties.trim() : '';
    const description = typeof req.body.newdishDescription === 'string'
        ? req.body.newdishDescription.trim()
        : '';
    const numberPrice = isValidPrice(req.body.newdishPrice) ? Number(req.body.newdishPrice) : NaN;

    if (req.body.confirmed === 'no') {
        await removeImagePending(stagedImage);
        return res.render('new_dish', {
            dish: {
                name: req.body.newdishName,
                healingProperties: req.body.newdishHealingProperties,
                dishDescription: req.body.newdishDescription,
                typeOfMeal: req.body.newdishTypeofmeal,
                chef: req.body.newdishChef,
                foodCriticReview: req.body.newdishReview,
                price: req.body.newdishPrice
            },
            hasFormValues: true
        });
    }
    //TODO TERMINAR VALIDACIONES(SALTA ERROR DE IMAGEN CUANDO NO DEBERIA) 
    // if (!name) return errorPage(400, 'The dish name cannot be empty.');
    if (!name) {
        response.nameError = "The dish name cannot be empty";
        errorFlag = true;
    } else if (name != '' && (name[0] !== name[0].toUpperCase())) {
        // return errorPage(400, 'The first letter of the dish name must be uppercase.');
        response.nameError = "The first letter of the dish name must be uppercarse";
        errorFlag = true;
    }

    if (!healingProperties) {
        response.healingPropertiesError = "The healing properties cannot be empty";
        errorFlag = true;
    }

    // if (!description) return errorPage(400, 'The dish description cannot be empty.');
    if (!description) {
        response.descriptionError = "The description cannot be empty";
        errorFlag = true;
    } else if (description.length < 5 || description.length > 30) {
        // return errorPage(400, 'The description must be between 5 and 30 characters.');
        response.descriptionError = "The description must be between 5 and 30 characters.";
        errorFlag = true;


    }

    if (!Number.isFinite(numberPrice) || numberPrice < 0 || numberPrice > 1000) {
        // return errorPage(400, 'The price must be between 0 and 1000, with at most two decimal places.');
        response.dishPriceError = "The price must be between 0 and 1000, with at most two decimal places";
        errorFlag = true;
    }
    if (!req.body.newdishTypeofmeal) {
        // return errorPage(400, 'You must choose a type of meal.');
        response.typeOfMealError = "You must choose a type of meal";
        errorFlag = true;
    }

    //This is commented because the image error is NOT implemented YET
    // if (!stagedImage) {
    //     // return errorPage(400, 'Please upload an image for the dish.');
    //     response.errorImage = "Please upload an image for the dish";
    //     errorFlag = true;
    // }

    
    if (errorFlag) return res.status(400).json(response);

    let promotedImage = false;
    try {
        const allDishes = await board.getPosts();
        const dishExists = allDishes.some(dish =>
            typeof dish.name === 'string' && dish.name.trim().toLowerCase() === name.toLowerCase()
        );
        if (dishExists) return errorPage(400, 'A dish with this name already exists.');

        const dish = {
            name,
            healingProperties: req.body.newdishHealingProperties,
            dishDescription: description,
            typeOfMeal: req.body.newdishTypeofmeal,
            chef: req.body.newdishChef,
            foodCriticReview: req.body.newdishReview,
            price: numberPrice,
            imageFilename: stagedImage
        };

        if (req.body.confirmed !== 'yes' || req.file) {
            return renderConfirmation(res, {
                title: `Add ${name} to the menu?`,
                message: 'Save this new dish to the menu?',
                confirmUrl: '/new_dish',
                fields: [
                    ['newdishName', name],
                    ['newdishHealingProperties', req.body.newdishHealingProperties || ''],
                    ['newdishDescription', description],
                    ['newdishTypeofmeal', req.body.newdishTypeofmeal],
                    ['newdishChef', req.body.newdishChef],
                    ['newdishReview', req.body.newdishReview || ''],
                    ['newdishPrice', String(numberPrice)],
                    ['stagedImage', stagedImage]
                ]
            });
        }

        if (path.basename(stagedImage) !== stagedImage) {
            return errorPage(400, 'The uploaded image is invalid.');
        }
        await fs.access(path.join(PENDING_UPLOADS_FOLDER_NAME, stagedImage));
        await fs.rename(
            path.join(PENDING_UPLOADS_FOLDER_NAME, stagedImage),
            path.join(UPLOADS_FOLDER_NAME, stagedImage)
        );
        promotedImage = true;

        const saved = await board.saveDish(dish);
        if (!saved) {
            await fs.rm(path.join(UPLOADS_FOLDER_NAME, stagedImage), { force: true });
            return errorPage(500, 'The dish could not be saved.');
        }

        await removeAllPendingImages();
        return res.redirect(303, '/');
    } catch (error) {
        console.error(error);
        await removeImagePending(stagedImage);
        if (promotedImage) {
            await fs.rm(path.join(UPLOADS_FOLDER_NAME, stagedImage), { force: true });
        }
        return errorPage(500, 'Error al guardar el plato.');
    }
});

export default router;