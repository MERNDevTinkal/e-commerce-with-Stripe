import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { createCheckoutSession } from '../api';

function formatMoney(cents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100);
}

export default function Cart() {
  const { items, setQty, remove, totalInCents, checkoutPayload, clear } =
    useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function pay() {
    setError(null);
    setLoading(true);
    try {
      const { url } = await createCheckoutSession(checkoutPayload);
      window.location.href = url;
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <>
        <h1 className="page-title">Cart</h1>
        <p className="lead">Your cart is empty.</p>
        <Link to="/" className="btn btn-ghost">
          Continue shopping
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="page-title">Cart</h1>
      <p className="lead">
        Review items, then continue to Stripe Checkout (test mode).
      </p>
      <ul className="cart-list">
        {items.map((x) => (
          <li key={x._id} className="cart-row">
            <div>
              <strong>{x.name}</strong>
              <span className="price" style={{ fontSize: '0.85rem' }}>
                {formatMoney(x.priceInCents)} each
              </span>
            </div>
            <div className="cart-actions">
              <button
                type="button"
                aria-label="Decrease"
                onClick={() => setQty(x._id, x.quantity - 1)}
              >
                −
              </button>
              <span style={{ minWidth: 24, textAlign: 'center' }}>{x.quantity}</span>
              <button
                type="button"
                aria-label="Increase"
                onClick={() => setQty(x._id, x.quantity + 1)}
              >
                +
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem' }}
                onClick={() => remove(x._id)}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p className="total">Total: {formatMoney(totalInCents)}</p>
      {error ? <p className="error">{error}</p> : null}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-primary"
          disabled={loading}
          onClick={pay}
        >
          {loading ? 'Redirecting…' : 'Pay with Stripe'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={clear}>
          Clear cart
        </button>
        <Link to="/" className="btn btn-ghost">
          Add more
        </Link>
      </div>
      <p className="note">
        <strong>Test cards:</strong> success <code>4242 4242 4242 4242</code>,
        any future expiry, any CVC. See{' '}
        <a
          href="https://stripe.com/docs/testing"
          target="_blank"
          rel="noreferrer"
        >
          Stripe testing docs
        </a>
        .
      </p>
    </>
  );
}
