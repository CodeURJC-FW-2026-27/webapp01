import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';

import * as board from '../board.js';
import { UPLOADS_FOLDER_NAME } from '../services/load_initdata.js';

export const PENDING_UPLOADS_FOLDER_NAME = path.join(UPLOADS_FOLDER_NAME, '.pending');
await fs.mkdir(PENDING_UPLOADS_FOLDER_NAME, { recursive: true });

export const editUpload = multer({ dest: PENDING_UPLOADS_FOLDER_NAME });

export async function removePendingUpload(filename) {
    if (typeof filename === 'string' && filename && path.basename(filename) === filename) {
        await fs.rm(path.join(PENDING_UPLOADS_FOLDER_NAME, filename), { force: true });
    }
}


async function removePendingImage(filename){
    if (typeof filename === 'string' && filename && path.basename(filename) === filename) {
        await fs.rm(path.join(PENDING_UPLOADS_FOLDER_NAME, filename), { force: true });
    }
} 

const router = express.Router();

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

    return res.download(path.join(PENDING_UPLOADS_FOLDER_NAME, filename));
});


//Routes to handle the pending image upload and removal
router.post('/save-pending-image', editUpload.single('dishImage'), async (req, res) => {

    if (!req.file) {
        return res.status(400).json({
            error: 'File not provided or invalid. Please upload a valid image file.'
        });
    }

    return res.status(200).json({
        filename: req.file.filename
    });
});


//todavia no hice nada con esto, pero lo dejo preparado para cuando haga la funcionalidad de eliminar imagenes pendientes
router.get('/remove-pending-image/:filename', (req, res) => {
    const filename = req.params.filename;
    if (path.basename(filename) !== filename) {
        return res.status(404).render('error', {
            errorMessage: 'The requested image could not be found.'
        });
    }

    
});

export default router;