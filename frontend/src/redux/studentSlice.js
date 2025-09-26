// src/redux/studentSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Optional: send accessCode and name to backend
export const joinClass = createAsyncThunk(
  "student/joinClass",
  async ({ name, accessCode }, { rejectWithValue }) => {
    try {
      const response = await axios.post("http://localhost:5000/join-class", { name, accessCode });
      return response.data; // can be class info or any backend response
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const studentSlice = createSlice({
  name: "student",
  initialState: {
    name: "", // student name
    accessCode: null,
    joinedClass: null,
    error: null,
    loading: false,
  },
  reducers: {
    setStudent: (state, action) => {
      state.name = action.payload.name;
      state.accessCode = action.payload.accessCode;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(joinClass.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(joinClass.fulfilled, (state, action) => {
        state.loading = false;
        state.joinedClass = action.payload?.accessCode || state.accessCode;
        state.name = action.payload?.name || state.name;
      })
      .addCase(joinClass.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setStudent, clearError } = studentSlice.actions;
export default studentSlice.reducer;
