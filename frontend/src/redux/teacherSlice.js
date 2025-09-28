import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { getSocket } from "../socket"; // adjust path as needed

const BASIC_URL = "http://localhost:5001";

// 🔹 Async thunk for teacher signup
export const signupTeacher = createAsyncThunk(
  "teacher/signupTeacher",
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(`${BASIC_URL}/api/instructor/signup`, {
        name,
        email,
        password,
      });

      localStorage.setItem("teacherToken", data.token);

      return {
        username: data.instructor.name,
        id: data.instructor.id,
        email: data.instructor.email,
        classId: "",
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Signup failed");
    }
  }
);

// 🔹 Async thunk for teacher login
export const loginTeacher = createAsyncThunk(
  "teacher/loginTeacher",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(`${BASIC_URL}/api/instructor/login`, {
        email,
        password,
      });

      localStorage.setItem("teacherToken", data.token);

      return {
        username: data.instructor.name,
        id: data.instructor.id,
        email: data.instructor.email,
        classId: "",
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Network error");
    }
  }
);

// 🔹 Async thunk for fetching teacher's classes
export const fetchTeacherClasses = createAsyncThunk(
  "teacher/fetchTeacherClasses",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("teacherToken");
      if (!token) throw new Error("No token found");

      const decoded = jwtDecode(token);
      const teacherId = decoded.id || decoded.teacherId || decoded.userId;

      if (!teacherId) throw new Error("Invalid token: No teacher ID found");

      const { data } = await axios.get(`${BASIC_URL}/api/class/${teacherId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const normalized = data.map((cls) => ({
        ...cls,
        classCode: cls.classCode || cls.accessCode || "",
      }));

      return normalized;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch classes"
      );
    }
  }
);

// 🔹 Async thunk for teacher joining a class via socket
export const joinClassTeacher = createAsyncThunk(
  "teacher/joinClass",
  async ({ name, classId }, { rejectWithValue }) => {
    const socket = getSocket();

    return new Promise((resolve, reject) => {
      let timeout;

      try {
        // Timeout if server doesn't respond
        timeout = setTimeout(() => {
          reject(rejectWithValue("Server did not respond in time"));
        }, 5000);

        // Emit joinClass with acknowledgement
        socket.emit("joinClass", { name, classId }, (response) => {
          clearTimeout(timeout);
          if (response?.success) {
            resolve({ classId, success: true });
          } else {
            reject(rejectWithValue(response?.message || "Failed to join class"));
          }
        });

        // Handle all questions event
        socket.once("allQuestionOfthisClass", (questions) => {
          clearTimeout(timeout);
          resolve({ classId, success: true, questions });
        });

        // Handle server-side socket error
        socket.once("socketError", (err) => {
          clearTimeout(timeout);
          reject(rejectWithValue(err.message || "Server error while joining class"));
        });

        // Handle connection errors
        socket.once("connect_error", (err) => {
          clearTimeout(timeout);
          reject(rejectWithValue(err.message || "Socket connection error"));
        });
      } catch (err) {
        clearTimeout(timeout);
        reject(rejectWithValue(err.message || "Unexpected socket error"));
      }
    });
  }
);

const teacherSlice = createSlice({
  name: "teacher",
  initialState: {
    username: "",
    id: "",
    email: "",
    classId: "",
    isAuthenticated: false,
    error: null,
    loading: false,
    classes: [],
  },
  reducers: {
    logout: (state) => {
      state.username = "";
      state.id = "";
      state.email = "";
      state.classId = "";
      state.isAuthenticated = false;
      state.error = null;
      state.loading = false;
      state.classes = [];
      localStorage.removeItem("teacherToken");
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // 🔹 Signup
      .addCase(signupTeacher.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupTeacher.fulfilled, (state, action) => {
        state.username = action.payload.username;
        state.id = action.payload.id;
        state.email = action.payload.email;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(signupTeacher.rejected, (state, action) => {
        state.error = action.payload || "Failed to sign up";
        state.isAuthenticated = false;
        state.loading = false;
      })

      // 🔹 Login
      .addCase(loginTeacher.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginTeacher.fulfilled, (state, action) => {
        state.username = action.payload.username;
        state.id = action.payload.id;
        state.email = action.payload.email;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(loginTeacher.rejected, (state, action) => {
        state.error = action.payload || "Failed to log in";
        state.isAuthenticated = false;
        state.loading = false;
      })

      // 🔹 Fetch classes
      .addCase(fetchTeacherClasses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeacherClasses.fulfilled, (state, action) => {
        state.classes = action.payload;
        state.classId = action.payload[0]?.classCode || "";
        state.loading = false;
      })
      .addCase(fetchTeacherClasses.rejected, (state, action) => {
        state.error = action.payload || "Failed to fetch classes";
        state.loading = false;
      })

      // 🔹 Join class via socket
      .addCase(joinClassTeacher.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(joinClassTeacher.fulfilled, (state, action) => {
        state.classId = action.payload.classId || "";
        state.loading = false;

        // Optional: push new class into classes if not already there
        if (action.payload.classId && !state.classes.some(c => c.classCode === action.payload.classId)) {
          state.classes.push({ classCode: action.payload.classId });
        }
      })
      .addCase(joinClassTeacher.rejected, (state, action) => {
        state.error = action.payload || "Failed to join class";
        state.loading = false;
      });
  },
});

export const { logout, clearError } = teacherSlice.actions;
export default teacherSlice.reducer;
