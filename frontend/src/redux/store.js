import { configureStore } from "@reduxjs/toolkit";
import studentReducer from "./studentSlice";
import authReducer from "../store/authSlice"; // if you also have teacher login

export const store = configureStore({
  reducer: {
    student: studentReducer,
    auth: authReducer,
  },
});
