import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { AuthState, LoginCredentials, User } from "../../types/auth";
import baseConfig from "../../config/baseConfig";

//  Restore from localStorage
const tokenFromStorage = localStorage.getItem("token") || "";
const rawUser = localStorage.getItem("user");

let userFromStorage: User | null = null;
try {
  if (rawUser && rawUser !== "undefined") {
    userFromStorage = JSON.parse(rawUser);
  }
} catch {
  userFromStorage = null;
}

//  Set token if present
if (tokenFromStorage) {
  axios.defaults.headers.common["Authorization"] = `Bearer ${tokenFromStorage}`;
}
function decodeJWT(token: string) {
    const payloadBase64 = token.split('.')[1]; // get the payload
    const payloadJson = atob(payloadBase64); // decode from Base64
    return JSON.parse(payloadJson); // convert to object
}

//  Login Thunk
export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseConfig.baseURL}/api/Auth/login`,
        credentials,
        { validateStatus: () => true } //  prevent auto throw
      );

      if (response.status !== 200) {
        const message = response.data?.message || "Invalid credentials";
        return rejectWithValue(message);
      }

      const { user, token } = response.data;

      // Save to localStorage safely
      if (token) {
        localStorage.setItem("token", token);
        const decodedToken = decodeJWT(token);
        localStorage.setItem("EmployeeId", decodedToken.EmployeeId || "");
        localStorage.setItem("userId", decodedToken.UserId || "");
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      return user;
    } catch (err: any) {
      return rejectWithValue("Network error, please try again");
    }
  }
);


//  Logout Thunk (no API call)
export const logoutUser = createAsyncThunk("auth/logout", async () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  delete axios.defaults.headers.common["Authorization"];

  // Clear cookies if needed
  document.cookie.split(";").forEach((c) => {
    document.cookie = c
      .replace(/^ +/, "")
      .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
  });

  return null;
});

//  Initial state
const initialState: AuthState = {
  isAuthenticated: !!tokenFromStorage && tokenFromStorage.trim() !== "",
  user: rawUser && rawUser !== "undefined" ? JSON.parse(rawUser) : null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.error = action.payload as string;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.user = null;
        state.error = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
