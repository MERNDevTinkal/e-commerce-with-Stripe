import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import productsRouter from './routes/products.js';
import checkoutRouter from './routes/checkout.js';
import {
  handleStripeWebhook,
  stripeWebhookMiddleware,
} from './routes/webhook.js';

const app = express();
const PORT = process.env.PORT || 5000;
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: clientUrl,
    credentials: true,
  })
);

app.post(
  '/api/webhooks/stripe',
  stripeWebhookMiddleware(),
  handleStripeWebhook
);

app.use(express.json());

app.use('/api/products', productsRouter);
app.use('/api/checkout', checkoutRouter);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

async function start() {
  const uri =
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/stripe-ecommerce';
  await mongoose.connect(uri);
  console.log('MongoDB connected');

  app.listen(PORT, () => {
    console.log(`API http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
