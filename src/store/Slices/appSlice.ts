import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AppState, Theme, Language } from "../../types/app";

const initialState: AppState = {
  theme: "light",
  language: "en",
  direction: "ltr",
  sidebarCollapsed: false,
};

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
    },
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload;
      state.direction = action.payload === "ar" ? "rtl" : "ltr";
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },
  },
});

export const { setTheme, setLanguage, toggleSidebar, setSidebarCollapsed } =
  appSlice.actions;
export default appSlice.reducer;
