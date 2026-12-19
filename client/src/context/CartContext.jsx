import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { customerApi } from '../api/client';
import { useAuth } from './AuthContext';
import { useStore } from './StoreContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'nb_guest_cart';

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { catalogVersion } = useStore();
  const [cart, setCart] = useState({ items: [], subtotal: 0, deliveryFee: 0, totalAmount: 0, itemCount: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cartToast, setCartToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setCartToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setCartToast((curr) => (curr && Date.now() - curr.id >= 2800 ? null : curr));
    }, 3000);
  }, []);

  const computeGuestCart = useCallback((items) => {
    const mapped = items.map((i) => {
      const extraCheese = Boolean(i.extraCheese && i.product.extraCheeseAvailable);
      const extraCheeseFee = extraCheese ? i.product.extraCheesePrice ?? 10 : 0;
      const unitPrice = i.product.price + extraCheeseFee;
      return {
        ...i,
        extraCheese,
        extraCheeseFee,
        unitPrice,
        lineTotal: unitPrice * i.quantity,
        inStock: i.product.isAvailable && i.product.stock >= i.quantity,
      };
    });
    const subtotal = mapped.reduce((s, i) => s + i.lineTotal, 0);
    const deliveryFee = mapped.length > 0 ? 5 : 0;
    const itemCount = mapped.reduce((s, i) => s + i.quantity, 0);
    return {
      items: mapped,
      subtotal,
      deliveryFee,
      totalAmount: subtotal + deliveryFee,
      itemCount,
    };
  }, []);

  const loadCart = useCallback(async () => {
    if (authLoading) return;
    if (isAuthenticated) {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        try {
          const { data } = await customerApi.post('/cart/sync', {
            items: guestItems.map((g) => ({
              productId: g.product._id,
              quantity: g.quantity,
              extraCheese: Boolean(g.extraCheese),
            })),
          });
          localStorage.removeItem(GUEST_CART_KEY);
          setCart(data);
          return;
        } catch {
          // fallback to fetch cart
        }
      }
      try {
        const { data } = await customerApi.get('/cart');
        setCart(data);
      } catch {
        // ignore
      }
    } else {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        try {
          const { data } = await customerApi.get('/public/products');
          const liveMap = new Map((data.products || []).map((p) => [p._id, p]));
          const refreshed = guestItems
            .map((g) => {
              const live = liveMap.get(g.product._id);
              return live ? { ...g, product: live } : null;
            })
            .filter(Boolean);
          localStorage.setItem(GUEST_CART_KEY, JSON.stringify(refreshed));
          setCart(computeGuestCart(refreshed));
          return;
        } catch {
          // fallback to cached guest cart
        }
      }
      setCart(computeGuestCart(guestItems));
    }
  }, [isAuthenticated, authLoading, computeGuestCart]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      return;
    }
    loadCart();
  }, [loadCart, catalogVersion]);

  const addToCart = useCallback(
    async (product, quantity = 1, extraCheese = false) => {
      if (!product.isAvailable || product.stock <= 0) {
        showToast(`${product.name} is currently unavailable.`, 'error');
        return false;
      }

      const applyCheese = Boolean(extraCheese && product.extraCheeseAvailable);
      setBusy(true);
      try {
        if (isAuthenticated) {
          const { data } = await customerApi.post('/cart/items', {
            productId: product._id,
            quantity,
            extraCheese: applyCheese,
          });
          setCart(data);
        } else {
          const guest = readGuestCart();
          const idx = guest.findIndex((i) => i.product._id === product._id);
          const nextQty = idx >= 0 ? guest[idx].quantity + quantity : quantity;
          if (nextQty > product.stock) {
            showToast(`Only ${product.stock} left in stock.`, 'error');
            return false;
          }
          if (idx >= 0) {
            guest[idx].quantity = nextQty;
            if (applyCheese) guest[idx].extraCheese = true;
          } else {
            guest.push({ product, quantity, extraCheese: applyCheese });
          }
          localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guest));
          setCart(computeGuestCart(guest));
        }
        showToast(`Added ${product.name} to loadout!`, 'success');
        return true;
      } catch (err) {
        showToast(err.response?.data?.message || 'Could not add snack to cart.', 'error');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [isAuthenticated, computeGuestCart, showToast]
  );

  const toggleExtraCheese = useCallback(
    async (productId, nextExtraCheese) => {
      setBusy(true);
      try {
        if (isAuthenticated) {
          const { data } = await customerApi.patch(`/cart/items/${productId}`, {
            extraCheese: nextExtraCheese,
          });
          setCart(data);
        } else {
          const guest = readGuestCart().map((i) =>
            i.product._id === productId ? { ...i, extraCheese: nextExtraCheese } : i
          );
          localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guest));
          setCart(computeGuestCart(guest));
        }
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to update extra cheese option.', 'error');
      } finally {
        setBusy(false);
      }
    },
    [isAuthenticated, computeGuestCart, showToast]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      setBusy(true);
      try {
        if (isAuthenticated) {
          const { data } = await customerApi.patch(`/cart/items/${productId}`, { quantity });
          setCart(data);
        } else {
          let guest = readGuestCart();
          if (quantity <= 0) {
            guest = guest.filter((i) => i.product._id !== productId);
          } else {
            guest = guest.map((i) =>
              i.product._id === productId
                ? { ...i, quantity: Math.min(quantity, i.product.stock) }
                : i
            );
          }
          localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guest));
          setCart(computeGuestCart(guest));
        }
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to update quantity.', 'error');
      } finally {
        setBusy(false);
      }
    },
    [isAuthenticated, computeGuestCart, showToast]
  );

  const removeItem = useCallback(
    async (productId) => {
      setBusy(true);
      try {
        if (isAuthenticated) {
          const { data } = await customerApi.delete(`/cart/items/${productId}`);
          setCart(data);
        } else {
          const guest = readGuestCart().filter((i) => i.product._id !== productId);
          localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guest));
          setCart(computeGuestCart(guest));
        }
      } finally {
        setBusy(false);
      }
    },
    [isAuthenticated, computeGuestCart]
  );

  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      await customerApi.delete('/cart').catch(() => {});
    }
    localStorage.removeItem(GUEST_CART_KEY);
    setCart({ items: [], subtotal: 0, deliveryFee: 0, totalAmount: 0, itemCount: 0 });
  }, [isAuthenticated]);

  return (
    <CartContext.Provider
      value={{
        cart,
        busy,
        drawerOpen,
        setDrawerOpen,
        cartToast,
        addToCart,
        updateQuantity,
        toggleExtraCheese,
        removeItem,
        clearCart,
        loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
