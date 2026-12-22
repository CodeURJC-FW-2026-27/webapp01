import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';

import * as board from '../board.js';
import { UPLOADS_FOLDER_NAME } from '../config/load_initdata.js';
import { uploadMulter, removeAllPendingImages } from './images.router.js';
import { isValidPrice, isValidReview } from '../services/route-helpers.js';

const router = express.Router();


router.get('/new_dish', (req, res) => {
    res.render('new_dish', { showNewDish: false });
});

router.post('/new_dish/toEdit', async (req, res) => {
    let idResponse = {
        newId: ''
    }
    //Picks the last id 
    const lastDish =await board.getLastID();

    idResponse.newId = lastDish;

    res.json(idResponse);
});

router.post('/dish-validations', async (req, res) => {
    const name = typeof req.body.newdishName === 'string'
        ? req.body.newdishName.trim()
        : '';
    const dishId = typeof req.body.dishId === 'string' ? req.body.dishId : '';

    if (name && name[0] !== name[0].toUpperCase()) {
        return res.json({ nameError: 'The first letter of the dish name must be uppercase.' });
    }

    try {
        const dishes = await board.getPosts();
        const dishExists = dishes.some(dish =>
            dish._id.toString() !== dishId &&
            typeof dish.name === 'string' &&
            dish.name.trim().toLowerCase() === name.toLowerCase()
        );

        if (dishExists) {
            return res.json({ nameError: 'This dish name already exists!' });
        }

        return res.json({ nameError: '' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not validate the dish name.' });
    }
});

router.post('/new_dish', uploadMulter.single('newdishImage'), async (req, res) => {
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
        imageError: '',
        errorFlag: false,
        dishExists: false,
        dishErrorMessage: ''
    }
    response.errorFlag = false;


    const imageDish = req.file?.filename || (typeof req.body.stagedImage === 'string' ? req.body.stagedImage : '');
    const name = typeof req.body.newdishName === 'string' ? req.body.newdishName.trim() : '';
    const healingProperties = typeof req.body.newdishHealingProperties === 'string' ? req.body.newdishHealingProperties.trim() : '';
    const description = typeof req.body.newdishDescription === 'string'
        ? req.body.newdishDescription.trim()
        : '';
    const numberPrice = isValidPrice(req.body.newdishPrice) ? Number(req.body.newdishPrice) : NaN;

    const numberReview = isValidReview(req.body.newdishReview) ? Number(req.body.newdishReview) : NaN;



    if (!name) {
        response.nameError = "The dish name cannot be empty";
        response.errorFlag = true;
    } else if (name != '' && (name[0] !== name[0].toUpperCase())) {
        response.nameError = "The first letter of the dish name must be uppercarse";
        response.errorFlag = true;
    }

    if (!healingProperties) {
        response.healingPropertiesError = "The healing properties cannot be empty";
        response.errorFlag = true;
    }

    if (!description) {
        response.descriptionError = "The description cannot be empty";
        response.errorFlag = true;
    } else if (description.length < 5 || description.length > 30) {
        response.descriptionError = "The description must be between 5 and 30 characters.";
        response.errorFlag = true;
    }

    if (!Number.isFinite(numberPrice) || numberPrice < 0 || numberPrice > 1000) {
        response.dishPriceError = "The price must be between 0 and 1000, with at most two decimal places";
        response.errorFlag = true;
    }

    if (!Number.isFinite(numberReview) || numberReview < 0 || numberReview > 5) {
        response.foodCriticReviewError = "The review must be between 0 and 5";
        response.errorFlag = true;
    }

    if (!req.body.newdishTypeofmeal) {
        response.typeOfMealError = "You must choose a type of meal";
        response.errorFlag = true;
    }
    if (!req.body.newdishChef) {
        response.chefError = "You must choose a type of meal";
        response.errorFlag = true;
    }
    if(!imageDish) {
        await fs.rm(path.join(UPLOADS_FOLDER_NAME, imageDish), { force: true });
        response.imageError = "You must upload an image";
        response.errorFlag = true;
    } else if(path.basename(imageDish) !== imageDish) {
        await fs.rm(path.join(UPLOADS_FOLDER_NAME, imageDish), { force: true });
        response.imageError = "Invalid image filename";
        response.errorFlag = true;
    }

    //If something went wrong with the validations returns this
    if (response.errorFlag) return res.status(400).json(response);

    try {
        const allDishes = await board.getPosts();
        const dishExists = allDishes.some(dish =>
            typeof dish.name === 'string' && dish.name.trim().toLowerCase() === name.toLowerCase()
        );
        //If the dishName already exists returns here
        if (dishExists) {
            response.dishExists = true;
            response.dishErrorMessage = 'This dish name already exists!';
            response.errorFlag = true;
            return res.status(400).json(response);
        }


        const dish = {
            name,
            healingProperties: req.body.newdishHealingProperties,
            dishDescription: description,
            typeOfMeal: req.body.newdishTypeofmeal,
            chef: req.body.newdishChef,
            foodCriticReview: numberReview,
            price: numberPrice,
            imageFilename: imageDish
        };

        const saved = await board.saveDish(dish);
        if (!saved) {
            response.dishErrorMessage = 'The dish could not be saved. Please try again.';
            response.errorFlag = true;
            return res.status(500).json(response);
        }

        await removeAllPendingImages();

        //If the fetch is OK:
        if (!response.errorFlag) return res.json(response);

    } catch (error) {
        console.error(error);
        await removeAllPendingImages(imageDish);
        response.dishErrorMessage = 'The dish could not be saved. Please try again.';
        return res.status(400).json(response);
    }
});

export default router;