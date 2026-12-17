let actionLogs = [];
const listeners = new Set();

export const getActionLogs = () => actionLogs;

export const subscribeActionLogs = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export const analyticsMiddleware = () => (next) => (action) => {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: action.type,
    time: new Date().toLocaleTimeString(),
  };
  actionLogs = [entry, ...actionLogs].slice(0, 20);
  listeners.forEach((cb) => cb(actionLogs));
  console.info(`[Redux Middleware] ${entry.time} -> ${entry.type}`);
  return next(action);
};

export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  const state = store.getState();

  try {
    localStorage.setItem('shoppulse_cart', JSON.stringify(state.cart));
    localStorage.setItem('shoppulse_auth', JSON.stringify(state.auth));
    localStorage.setItem('shoppulse_orders', JSON.stringify(state.orders.list));
    localStorage.setItem(
      'shoppulse_prefs',
      JSON.stringify({
        selectedCategory: state.products.selectedCategory,
        sortBy: state.products.sortBy,
      })
    );
  } catch {
    // Ignore storage quota errors
  }

  return result;
};
