import { useEffect, useState } from 'react';
import { fetchProducts } from '../api';
import { useCart } from '../context/CartContext';

function formatMoney(cents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100);
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  const { add } = useCart();

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <p className="error">
        {error} — Is the API running on port 5000? Did you run{' '}
        <code>npm run seed</code>?
      </p>
    );
  }

  if (products.length === 0) {
    return <p className="lead">Loading products…</p>;
  }

  return (
    <>
      <h1 className="page-title">Shop</h1>
      <p className="lead">
        Browse products and add them to your cart to pay with Stripe Checkout.
      </p>
      <div className="grid">
        {products.map((p) => (
          <article key={p._id} className="card">
            {p.imageUrl ? (
              <img src={p.imageUrl} alt="" loading="lazy" />
            ) : (
              <div
                style={{
                  height: 160,
                  background: '#1a222d',
                }}
              />
            )}
            <div className="card-body">
              <h3>{p.name}</h3>
              <span className="price">{formatMoney(p.priceInCents)}</span>
              {p.description ? (
                <p className="desc">{p.description}</p>
              ) : null}
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => add(p)}
              >
                Add to cart
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
