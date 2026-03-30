import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const add = useCallback((product) => {
    setItems((prev) => {
      const id = product._id;
      const found = prev.find((x) => x._id === id);
      if (found) {
        return prev.map((x) =>
          x._id === id ? { ...x, quantity: x.quantity + 1 } : x
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const setQty = useCallback((productId, quantity) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((x) => x._id !== productId);
      return prev.map((x) =>
        x._id === productId ? { ...x, quantity } : x
      );
    });
  }, []);

  const remove = useCallback((productId) => {
    setItems((prev) => prev.filter((x) => x._id !== productId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const totalInCents = useMemo(
    () => items.reduce((s, x) => s + x.priceInCents * x.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      add,
      setQty,
      remove,
      clear,
      totalInCents,
      checkoutPayload: items.map((x) => ({
        productId: x._id,
        quantity: x.quantity,
      })),
    }),
    [items, add, setQty, remove, clear, totalInCents]
  );

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
}
