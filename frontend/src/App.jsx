import React from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import store, { persistor } from "./redux/store";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import StudentLogin from "./StudentLogin/StudentLogin.jsx";
import TeacherLogin from "./TeacherLogin/TeacherLogin.jsx";
import TeacherSignup from "./TeacherLogin/TeacherSignup.jsx";
import BoardPage from "./Board/Board.jsx";
import PrivateRoute from "./PrivateRoute.jsx";
import TeacherBoard from "./Board/TeacherBoard.jsx";
import TeacherDashboard from "./TeacherDashboard/TeacherDashboard.jsx";
import StudentPrivateRoute from "./SPrivateRoute.jsx";

import "./index.css";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<StudentLogin />} />
      <Route path="/teacher" element={<TeacherLogin />} />
      <Route path="/teacher/signup" element={<TeacherSignup />} />
      <Route path="/board" element={<StudentPrivateRoute><BoardPage /></StudentPrivateRoute>} />
      <Route path="/teacher-board" element={<PrivateRoute><TeacherBoard /></PrivateRoute>} />
      <Route path="/teacher-dashboard" element={<PrivateRoute><TeacherDashboard /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <Router>
          <AppRoutes />
        </Router>
      </PersistGate>
    </Provider>
  );
}