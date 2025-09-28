// studentSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getSocket } from "../socket";

// Async thunk for joining a class
export const joinClass = createAsyncThunk(
  "student/joinClass",
  async ({ name, classId }, { rejectWithValue }) => {
    const socket = getSocket();

    return new Promise((resolve, reject) => {
      let timeout;

      try {
        timeout = setTimeout(() => {
          reject(rejectWithValue("Server did not respond in time"));
        }, 5000);

        const handleAllQuestions = (questions) => {
          clearTimeout(timeout);
          resolve({ success: true, questions }); // ✅ passing questions
        };

        const handleSocketError = (err) => {
          clearTimeout(timeout);
          reject(rejectWithValue(err.message || "Server error while joining class"));
        };

        const handleConnectError = (err) => {
          clearTimeout(timeout);
          reject(rejectWithValue(err.message || "Socket connection error"));
        };

        socket.once("allQuestionOfthisClass", handleAllQuestions);
        socket.once("socketError", handleSocketError);
        socket.once("connect_error", handleConnectError);

        if (!socket.connected) {
          socket.connect();
          socket.once("connect", () => {
            socket.emit("joinClass", { name, classId });
          });
        } else {
          socket.emit("joinClass", { name, classId });
        }
      } catch (err) {
        clearTimeout(timeout);
        reject(rejectWithValue(err.message || "Unexpected socket error"));
      }
    });
  }
);

const studentSlice = createSlice({
  name: "student",
  initialState: {
    name: "",
    classId: "",
    isAuthenticated: false,
    loading: false,
    error: null,
    questions: [], // ✅ add questions here
  },
  reducers: {
    logout: (state) => {
      state.name = "";
      state.classId = "";
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      state.questions = []; // ✅ clear on logout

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
        state.name = action.meta.arg.name;
        state.classId = action.meta.arg.classId;
        state.isAuthenticated = true;
        state.loading = false;
        state.error = null;
        state.questions = action.payload.questions || [];
      })
      .addCase(joinClass.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to join class";
        state.isAuthenticated = false;
        state.questions = []; 
      });
  },
});

export const { logout, clearError } = studentSlice.actions;

// ✅ Selector to get questions in any component
export const selectQuestions = (state) => state.student.questions;

export default studentSlice.reducer;
