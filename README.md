# MERN e-commerce with Stripe

Express + MongoDB API and React (Vite) storefront using Stripe Checkout.

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- [Stripe account](https://dashboard.stripe.com) (test mode)
- [Stripe CLI](https://stripe.com/docs/stripe-cli) (optional, for local webhooks)

## Setup

**Server**

```bash
cd server
npm install
copy .env.example .env
```

Edit `server/.env`: set `STRIPE_SECRET_KEY` to your secret key (`sk_test_...`). For webhooks locally, run `stripe listen --forward-to localhost:5000/api/webhooks/stripe` and set `STRIPE_WEBHOOK_SECRET` to the `whsec_...` value.

```bash
npm run seed
npm run dev
```

API default: `http://localhost:5000`

**Client**

```bash
cd client
npm install
npm run dev
```

App default: `http://localhost:5173` (prox `/api` to the server).

## Scripts

| Location | Command | Purpose |
| -------- | ------- | ------- |
| `server` | `npm run dev` | API with nodemon |
| `server` | `npm start` | API without watch |
| `server` | `npm run seed` | Seed sample products |
| `client` | `npm run dev` | Vite dev server |
| `client` | `npm run build` | Production build |

## Test payment

Use card `4242 4242 4242 4242`, any future expiry, any CVC. See [Stripe testing](https://stripe.com/docs/testing).

## Security

Do not commit `server/.env` or expose `STRIPE_SECRET_KEY` in the browser. The publishable key (`pk_...`) is not used in this Checkout redirect flow.
