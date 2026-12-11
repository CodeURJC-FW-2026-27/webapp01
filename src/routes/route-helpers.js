import fs from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';

import { UPLOADS_FOLDER_NAME } from '../services/load_initdata.js';

export const PENDING_UPLOADS_FOLDER_NAME = path.join(UPLOADS_FOLDER_NAME, '.pending');
await fs.mkdir(PENDING_UPLOADS_FOLDER_NAME, { recursive: true });

export const editUpload = multer({ dest: PENDING_UPLOADS_FOLDER_NAME });

export const isValidPrice = value =>
    typeof value === 'string' && /^\d+(?:\.\d{1,2})?$/.test(value) && Number.isFinite(Number(value));

export function renderConfirmation(res, { title, message, confirmUrl, fields = [] }) {
    return res.render('confirmation', {
        confirmationTitle: title,
        confirmationMessage: message,
        confirmUrl,
        hiddenFields: fields.map(([name, value]) => ({ name, value }))
    });
}

export function getDishFormFields(body) {
    return [
        'newdishName',
        'newdishHealingProperties',
        'newdishTypeofmeal',
        'newdishChef',
        'newdishReview',
        'newdishPrice',
        'newdishDescription'
    ].map(name => ({
        name,
        value: typeof body[name] === 'string' ? body[name] : ''
    }));
}

export async function removePendingUpload(filename) {
    if (typeof filename === 'string' && filename && path.basename(filename) === filename) {
        await fs.rm(path.join(PENDING_UPLOADS_FOLDER_NAME, filename), { force: true });
    }
}