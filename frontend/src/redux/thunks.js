import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getSocket } from "../socket";

// Async thunk for joining a class
export const joinClass = createAsyncThunk(
  "student/joinClass",
  async ({ name, classCode }, { rejectWithValue }) => {
    const socket = getSocket();

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(rejectWithValue("Server did not respond in time"));
      }, 5000);

      const handleResponse = (response) => {
        clearTimeout(timeout);
        if (response.success) resolve(response);
        else reject(rejectWithValue(response.message));
      };

      const handleConnectError = (err) => {
        clearTimeout(timeout);
        reject(rejectWithValue(err.message));
      };

      socket.once("joinClassResponse", handleResponse);
      socket.once("connect_error", handleConnectError);

      if (!socket.connected) {
        socket.connect();
        socket.once("connect", () => {
          socket.emit("joinClass", { name, classCode });
        });
      } else {
        socket.emit("joinClass", { name, classCode });
      }
    });
  }
);

const studentSlice = createSlice({
  name: "student",
  initialState: {
    name: "",
    classCode: "",
    isAuthenticated: false, // <-- student login status
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.name = "";
      state.classCode = "";
      state.isAuthenticated = false;
      state.error = null;
      state.loading = false;
      const socket = getSocket();
      if (socket.connected) socket.disconnect();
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
        // When joinClass succeeds:
        state.name = action.meta.arg.name;
        state.classCode = action.meta.arg.classCode;
        state.isAuthenticated = true; // <-- set authenticated to true
        state.loading = false;
        state.error = null;
      })
      .addCase(joinClass.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to join class";
        state.isAuthenticated = false; // <-- ensure false on failure
      });
  },
});

export const { logout, clearError } = studentSlice.actions;
export default studentSlice.reducer;
