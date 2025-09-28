import { configureStore } from "@reduxjs/toolkit";
import studentReducer from "./studentSlice";
import teacherReducer from "./teacherSlice";

const store = configureStore({
  reducer: {
    student: studentReducer,
    teacher: teacherReducer,
  },
});

export default store;
