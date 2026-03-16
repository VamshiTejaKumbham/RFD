import { createSlice } from '@reduxjs/toolkit';

const alertSlice = createSlice({
  name: 'alerts',
  initialState: {
    alerts: [],
    unreadCount: 0,
  },
  reducers: {
    setAlerts: (state, action) => {
      state.alerts = action.payload;
      state.unreadCount = action.payload.filter((a) => !a.acknowledged).length;
    },
    addAlert: (state, action) => {
      state.alerts.unshift(action.payload);
      state.unreadCount += 1;
    },
    acknowledgeAlert: (state, action) => {
      const alert = state.alerts.find((a) => a._id === action.payload);
      if (alert) {
        alert.acknowledged = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
  },
});

export const { setAlerts, addAlert, acknowledgeAlert } = alertSlice.actions;
export default alertSlice.reducer;