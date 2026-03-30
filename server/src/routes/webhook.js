import express from 'express';
import Stripe from 'stripe';
import Order from '../models/Order.js';

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('Missing STRIPE_SECRET_KEY');
  return new Stripe(key);
}

async function handleStripeWebhook(req, res) {
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!whSecret) {
    console.error('Missing STRIPE_WEBHOOK_SECRET');
    return res.status(500).send('Webhook not configured');
  }

  const sig = req.headers['stripe-signature'];
  if (!sig) {
    return res.status(400).send('Missing stripe-signature');
  }

  let event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(req.body, sig, whSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;

        const existing = await Order.findOne({ stripeSessionId: session.id });
        if (existing) {
          break;
        }

        const stripe = getStripe();
        const full = await stripe.checkout.sessions.retrieve(session.id, {
          expand: ['line_items.data.price.product'],
        });

        const itemDocs = (full.line_items?.data || []).map((li) => {
          const price = li.price;
          const product = price && typeof price.product === 'object' ? price.product : null;
          return {
            name: product?.name || 'Item',
            quantity: li.quantity || 1,
            unitAmountInCents: price?.unit_amount ?? 0,
            productId: null,
          };
        });

        await Order.create({
          stripeSessionId: session.id,
          stripePaymentIntentId: session.payment_intent || null,
          customerEmail: session.customer_details?.email || session.customer_email || null,
          items: itemDocs,
          totalInCents: session.amount_total ?? 0,
          currency: session.currency || 'usd',
          status: 'paid',
        });

        console.log('Order saved for session', session.id);
        break;
      }
      default:
        break;
    }

    res.json({ received: true });
  } catch (e) {
    console.error('Webhook handler error:', e);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
}

export function stripeWebhookMiddleware() {
  return express.raw({ type: 'application/json' });
}

export { handleStripeWebhook };
