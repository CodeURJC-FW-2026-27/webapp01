import express from 'express';
import * as board from '../../board.js';

const router = express.Router();

router.get('/indexHasMore', async (req, res) => {
    const page = req.query.page || 1;
    const filter = req.query.filter || '';

    const { dishes } = await board.getDishesPage(filter, page);
    const hasMore = dishes.length > 0;

    res.json(hasMore);

});

router.get('/scrollIndex', async (req, res) => {
    const page = req.query.page || 1;
    const filter = req.query.filter || '';

    const { dishes } = await board.getDishesPage(filter, page);

    res.render('dishItem', { dishes });
});

export default router;