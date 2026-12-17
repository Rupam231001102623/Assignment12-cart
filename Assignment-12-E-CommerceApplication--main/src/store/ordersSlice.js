import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { clearCart } from './cartSlice';

const loadOrders = () => {
  try {
    return JSON.parse(localStorage.getItem('shoppulse_orders')) || [];
  } catch {
    return [];
  }
};

export const placeOrderAsync = createAsyncThunk(
  'orders/placeOrder',
  async ({ items, summary, shipping, user }, { dispatch }) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    const newOrder = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString(),
      customer: user?.name || shipping.fullName,
      address: `${shipping.address}, ${shipping.city} - ${shipping.pincode}`,
      paymentMethod: shipping.paymentMethod,
      items,
      summary,
      status: 'Confirmed',
    };
    dispatch(clearCart());
    return newOrder;
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    list: loadOrders(),
    status: 'idle',
    lastOrder: null,
  },
  reducers: {
    clearLastOrder(state) {
      state.lastOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrderAsync.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(placeOrderAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list.unshift(action.payload);
        state.lastOrder = action.payload;
      })
      .addCase(placeOrderAsync.rejected, (state) => {
        state.status = 'failed';
      });
  },
});

export const { clearLastOrder } = ordersSlice.actions;
export const selectOrders = (state) => state.orders.list;
export const selectLastOrder = (state) => state.orders.lastOrder;
export const selectOrderStatus = (state) => state.orders.status;

export default ordersSlice.reducer;
