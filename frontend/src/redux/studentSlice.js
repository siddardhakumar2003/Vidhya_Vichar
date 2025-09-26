import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getSocket } from "../socket";

export const joinClass = createAsyncThunk(
  "student/joinClass",
  async ({ name, classCode }, { rejectWithValue }) => {
    const socket = getSocket();

    return new Promise((resolve, reject) => {
      if (!socket.connected) socket.connect();

      socket.emit("joinClass", { name, classCode });

      socket.on("joinClassResponse", (response) => {
        if (response.success) resolve(response);
        else reject(rejectWithValue(response.message));
      });

      socket.on("connect_error", (err) => {
        reject(rejectWithValue(err.message));
      });
    });
  }
);

const studentSlice = createSlice({
  name: "student",
  initialState: {
    name: "",
    classCode: "",
    isAuthenticated: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.name = "";
      state.classCode = "";
      state.isAuthenticated = false;
      state.error = null;

      const socket = getSocket();
      if (socket.connected) socket.disconnect();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(joinClass.fulfilled, (state, action) => {
        state.name = action.payload.name;
        state.classCode = action.payload.accessCode;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(joinClass.rejected, (state, action) => {
        state.error = action.payload || "Failed to join class";
        state.isAuthenticated = false;
      });
  },
});

export const { logout } = studentSlice.actions;
export default studentSlice.reducer;
