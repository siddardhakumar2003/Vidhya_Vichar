// src/store/authSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Simulate API login (replace with real API later)
export const login = createAsyncThunk(
  "auth/login",
  async ({ username, password }, { rejectWithValue }) => {
    try {
      // Simulate API delay
      await new Promise((res) => setTimeout(res, 500));

      // Dummy validation
      if (username === "teacher" && password === "1234") {
        // Return user info and class info
        return { username, classInfo: "class101" };
      } else {
        return rejectWithValue("Invalid username or password");
      }
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    isAuthenticated: false,
    username: null,
    classInfo: null,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.isAuthenticated = false;
      state.username = null;
      state.classInfo = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.username = action.payload.username;
        state.classInfo = action.payload.classInfo;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
