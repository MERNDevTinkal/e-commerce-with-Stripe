import { Router } from 'express';
import Stripe from 'stripe';
import Product from '../models/Product.js';

const router = Router();

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('Missing STRIPE_SECRET_KEY');
  return new Stripe(key);
}

router.post('/create-session', async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'items array required' });
    }

    const stripe = getStripe();
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

    const lineInputs = [];
    for (const row of items) {
      const qty = Math.min(99, Math.max(1, parseInt(String(row.quantity), 10) || 1));
      lineInputs.push({ productId: row.productId, quantity: qty });
    }

    const ids = [...new Set(lineInputs.map((x) => x.productId))];
    const products = await Product.find({ _id: { $in: ids } }).lean();

    if (products.length !== ids.length) {
      return res.status(400).json({ error: 'One or more products not found' });
    }

    const byId = Object.fromEntries(products.map((p) => [String(p._id), p]));

    const line_items = lineInputs.map(({ productId, quantity }) => {
      const p = byId[productId];
      return {
        quantity,
        price_data: {
          currency: 'usd',
          unit_amount: p.priceInCents,
          product_data: {
            name: p.name,
            description: p.description?.slice(0, 500) || undefined,
            images: p.imageUrl ? [p.imageUrl] : undefined,
          },
        },
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: undefined,
      line_items,
      success_url: `${clientUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/checkout/cancel`,
      metadata: {
        app: 'stripe-learning-mern',
      },
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'Checkout failed' });
  }
});

router.get('/session/:sessionId', async (req, res) => {
  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(
      req.params.sessionId
    );
    if (session.payment_status !== 'paid') {
      return res
        .status(400)
        .json({ error: 'Session is not paid yet', payment_status: session.payment_status });
    }
    res.json({
      sessionId: session.id,
      amountTotal: session.amount_total,
      currency: session.currency,
      email:
        session.customer_details?.email || session.customer_email || null,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Could not load session' });
  }
});

export default router;
