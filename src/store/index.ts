import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./Slices/authSlice";
import appReducer from "./Slices/appSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    app: appReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
