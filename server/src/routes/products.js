import { Router } from 'express';
import Product from '../models/Product.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: 1 }).lean();
    res.json(products);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load products' });
  }
});

export default router;
