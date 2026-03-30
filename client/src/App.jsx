import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Cart from './pages/Cart';
import CheckoutSuccess from './pages/CheckoutSuccess';
import CheckoutCancel from './pages/CheckoutCancel';
import { useCart } from './context/CartContext';

function Header() {
  const { items } = useCart();
  const count = items.reduce((n, x) => n + x.quantity, 0);

  return (
    <header className="top">
      <Link to="/" className="brand">
        Mini Store
        <span className="badge">Stripe</span>
      </Link>
      <nav className="nav">
        <Link to="/">Shop</Link>
        <Link to="/cart">
          Cart{count > 0 ? ` (${count})` : ''}
        </Link>
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <div className="layout">
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout/success" element={<CheckoutSuccess />} />
        <Route path="/checkout/cancel" element={<CheckoutCancel />} />
      </Routes>
    </div>
  );
}
