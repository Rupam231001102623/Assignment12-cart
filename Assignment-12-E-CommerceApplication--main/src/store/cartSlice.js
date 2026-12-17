import { createSlice, createSelector } from '@reduxjs/toolkit';

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem('shoppulse_cart')) || { items: [], promoCode: '' };
  } catch {
    return { items: [], promoCode: '' };
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCart(),
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const existing = state.items.find((i) => i.id === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({
          id: product.id,
          title: product.title,
          image: product.image,
          category: product.category,
          priceINR: product.priceINR,
          quantity: 1,
        });
      }
    },
    updateQuantity(state, action) {
      const { id, delta } = action.payload;
      const item = state.items.find((i) => i.id === id);
      if (!item) return;
      item.quantity += delta;
      if (item.quantity <= 0) {
        state.items = state.items.filter((i) => i.id !== id);
      }
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    applyPromoCode(state, action) {
      state.promoCode = action.payload.trim().toUpperCase();
    },
    clearCart(state) {
      state.items = [];
      state.promoCode = '';
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, applyPromoCode, clearCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectPromoCode = (state) => state.cart.promoCode;

export const selectCartSummary = createSelector([selectCartItems, selectPromoCode], (items, promoCode) => {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.priceINR * i.quantity, 0);

  let discountRate = 0;
  if (promoCode === 'SAVE10' || promoCode === 'SURAJ10') {
    discountRate = 0.1;
  } else if (subtotal >= 5000) {
    discountRate = 0.05;
  }

  const discount = Math.round(subtotal * discountRate);
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.18);
  const finalPrice = taxable + tax;

  return { itemCount, subtotal, discount, discountRate, tax, finalPrice };
});

export default cartSlice.reducer;
