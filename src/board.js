import { MongoClient, ObjectId } from 'mongodb';
import { MENU_CATEGORIES } from './config/menu-categories.js';

const client = new MongoClient('mongodb://localhost:27017');

const db = client.db('RISTORANTE');
const posts = db.collection('DISHES');

export async function addPost(post) {
    return await posts.insertOne(post);
}

export async function addManyPosts(postsArray) {

    return await posts.insertMany(postsArray);
}

export async function deletePost(id) {

    return await posts.findOneAndDelete({ _id: new ObjectId(id) });
}

export async function getLastID(){
     let lastDish= await posts.findOne({}, {
        sort: { _id: -1 }
    });
    return lastDish._id;
}

export async function deletePosts() {

    return await posts.deleteMany();
}

export async function getPosts() {

    return await posts.find().toArray();
}

async function getPagePost(page = 1) {

    return await posts.find().limit(6).skip((page - 1) * 6).toArray();
}

async function getPagePostByName(name ,page = 1) {
    let result;

    if (name) {
        result= await posts.find({
            name:{$regex:name, $options:'i'}
        }).limit(6).skip((page - 1) * 6).toArray(); 
    }
    return result;
}

async function getPagePostByCategory(category, page = 1){
    let result;

    if (category) {
        result= await posts.find({
            typeOfMeal: category
        }).limit(6).skip((page - 1) * 6).toArray(); 
    }
    return result;
}

export async function getDishesPage(filter, page = 1) {
    let dishes;

    if (filter === undefined || filter === '') {
        dishes = await getPagePost(page);
    } else if (MENU_CATEGORIES.some(({ value }) => value === filter)) {
        dishes = await getPagePostByCategory(filter, page);
    } else {
        dishes = await getPagePostByName(filter, page);
    }

    return { dishes };
}


export async function getPost(id) {
    return await posts.findOne({ _id: new ObjectId(id) });
}

export async function saveDish(dish){
    if(dish){
        let result= await posts.insertOne(dish)
        return result.acknowledged;
    }
    return false;
}



export async function addIngredientDish(dishId, ingredient) {
    if (dishId && ingredient) {
        const result = await posts.updateOne(
            { _id: new ObjectId(dishId) },
            { $push: { ingredients: ingredient } }
        );
        return result.modifiedCount > 0;
    }
    return false;
}


export async function deleteIngredientDish(dishId, ingredientName) {
    if (dishId && ingredientName) {
        const result = await posts.updateOne(
            {_id: new ObjectId(dishId) },
            { $pull: { ingredients: { name: ingredientName } } }
        );
        return result.modifiedCount > 0;
    }
    return false;
}

export async function updateIngredientDish(dishId, oldName, ingredient) {
    if (!dishId || !oldName || !ingredient?.name) {
        return false;  
    }

    const result = await posts.updateOne(
        { _id: new ObjectId(dishId), 'ingredients.name': oldName },
        { $set: { 'ingredients.$': ingredient } }
    );

    return result.matchedCount > 0;
}

export async function updateDish(dishId, updatedDish) {
    if ((!dishId || !updatedDish)) {
        return false;
    }

    const result = await posts.updateOne(
        {_id: new ObjectId(dishId)},
        {$set: updatedDish}
    )

    return result.matchedCount > 0;

}



