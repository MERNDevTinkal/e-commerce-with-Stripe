import { Link } from 'react-router-dom';

export default function CheckoutCancel() {
  return (
    <div className="success-panel">
      <h1>Checkout cancelled</h1>
      <p className="lead" style={{ marginBottom: '1rem' }}>
        No charge was made. You can return to the cart and try again.
      </p>
      <Link to="/cart" className="btn btn-primary">
        Back to cart
      </Link>
    </div>
  );
}
