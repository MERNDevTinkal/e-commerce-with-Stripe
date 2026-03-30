import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchPaidSession } from '../api';

function formatMoney(cents, currency = 'usd') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

export default function CheckoutSuccess() {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!sessionId) {
      setError('Missing session_id in URL.');
      return;
    }
    fetchPaidSession(sessionId)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [sessionId]);

  if (error) {
    return (
      <div className="success-panel">
        <h1>Could not confirm payment</h1>
        <p className="error">{error}</p>
        <Link to="/cart">Back to cart</Link>
      </div>
    );
  }

  if (!data) {
    return <p className="lead">Verifying your payment…</p>;
  }

  return (
    <div className="success-panel">
      <h1>Payment successful</h1>
      <p>
        Charged{' '}
        <strong>
          {formatMoney(data.amountTotal, data.currency)}
        </strong>
        .
      </p>
      {data.email ? (
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
          Receipt email: {data.email}
        </p>
      ) : null}
      <p style={{ fontFamily: 'var(--mono)', fontSize: '0.8rem', color: 'var(--muted)' }}>
        Session <code>{data.sessionId}</code>
      </p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
        Back to shop
      </Link>
    </div>
  );
}
