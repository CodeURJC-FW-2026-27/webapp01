import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';

import * as board from '../board.js';
import { UPLOADS_FOLDER_NAME } from '../config/load_initdata.js';

export const PENDING_UPLOADS_FOLDER_NAME = path.join(UPLOADS_FOLDER_NAME, 'pending');
await fs.mkdir(PENDING_UPLOADS_FOLDER_NAME, { recursive: true });

export const pendingMulter = multer({ dest: PENDING_UPLOADS_FOLDER_NAME });
export const uploadMulter = multer({ dest: UPLOADS_FOLDER_NAME });

const router = express.Router();

//REMOVE AN IMAGE IN THE FOLDERS
export async function removeImageUpload(filename) {
    if (typeof filename === 'string' && filename && path.basename(filename) === filename) {
        await fs.rm(path.join(UPLOADS_FOLDER_NAME, filename), { force: true });
    }else{
        console.error(`Invalid filename provided for deletion: ${filename}`);
    }
}


export async function removeImagePending(filename){
    if (typeof filename === 'string' && filename && path.basename(filename) === filename) {
        await fs.rm(path.join(PENDING_UPLOADS_FOLDER_NAME, filename), { force: true });
    }else{
        console.error(`Invalid filename provided for deletion: ${filename}`);
    }
} 

//REMOVE ALL IMAGES IN THE PENDING FOLDER
export async function removeAllPendingImages() {
    const filenames = await fs.readdir(PENDING_UPLOADS_FOLDER_NAME);
    await Promise.all(filenames.map(filename =>
        fs.rm(path.join(PENDING_UPLOADS_FOLDER_NAME, filename), { recursive: true, force: true })
    ));
}

// Routes to return the download image
router.get('/image/:id', async (req, res) => {
    const post = await board.getPost(req.params.id);
    if (!post?.imageFilename) {
        return res.sendStatus(404);
    }

    return res.download(UPLOADS_FOLDER_NAME + post.imageFilename);
});

router.get('/pending-image/:filename', (req, res) => {
    const filename = req.params.filename;
    if (path.basename(filename) !== filename) {
        return res.status(404).render('error', {
            errorMessage: 'The requested image could not be found.'
        });
    }
    console.log({
        requested: filename,
        path: path.join(PENDING_UPLOADS_FOLDER_NAME, filename)
    });
    return res.download(path.join(PENDING_UPLOADS_FOLDER_NAME, filename));
});


//Routes to handle the pending image upload and removal
router.post('/save-pending-image', pendingMulter.single('dishImage'), async (req, res) => {

    if (!req.file) {
        return res.status(400).json({
            error: 'File not provided or invalid. Please upload a valid image file.'
        });
    }

    return res.status(200).json({
        filename: req.file.filename
    });
});

router.get('/remove-pending-image', async (req, res) => {
    try {
        await removeAllPendingImages();
        return res.sendStatus(204);
    } catch (error) {
        console.error('Could not remove pending images:', error);
        return res.sendStatus(500);
    }
});

router.get('/remove-previous-upload-image', async (req, res) => {
    const imageFileName = req.query.imageFileName;

    try {
        await removeImageUpload(imageFileName);
        return res.sendStatus(204);
    } catch (error) {
        console.error('Could not remove upload images:', error);
        return res.sendStatus(500);
    }
});


export default router;