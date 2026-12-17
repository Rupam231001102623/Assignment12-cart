import { createSlice } from '@reduxjs/toolkit';

const loadAuth = () => {
  try {
    return JSON.parse(localStorage.getItem('shoppulse_auth')) || { user: null };
  } catch {
    return { user: null };
  }
};

const authSlice = createSlice({
  name: 'auth',
  initialState: loadAuth(),
  reducers: {
    login(state, action) {
      state.user = {
        name: action.payload.name || 'Suraj Panja',
        email: action.payload.email || 'suraj@shoppulse.in',
        loggedInAt: new Date().toISOString(),
      };
    },
    logout(state) {
      state.user = null;
    },
  },
});

export const { login, logout } = authSlice.actions;
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.user);

export default authSlice.reducer;
