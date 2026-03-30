const BASE = '/api';

export async function fetchProducts() {
  const r = await fetch(`${BASE}/products`);
  if (!r.ok) throw new Error('Failed to load products');
  return r.json();
}

export async function createCheckoutSession(items) {
  const r = await fetch(`${BASE}/checkout/create-session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Checkout failed');
  return data;
}

export async function fetchPaidSession(sessionId) {
  const r = await fetch(`${BASE}/checkout/session/${encodeURIComponent(sessionId)}`);
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Could not verify session');
  return data;
}
