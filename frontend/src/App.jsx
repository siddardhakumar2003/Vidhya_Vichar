import React from "react";
import { Provider, useSelector } from "react-redux";
import { store } from "./redux/store";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./StudentLogin/StudentLogin.jsx";
import BoardPage from "./Board/Board.jsx";

function PrivateRoute({ children }) {
  const { isAuthenticated, accessCode } = useSelector((state) => state.student);

  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }

  // Pass accessCode as a prop to the children (BoardPage)
  return React.cloneElement(children, { accessCode });
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route
        path="/board"
        element={
          <PrivateRoute>
            <BoardPage />
          </PrivateRoute>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <Router>
        <AppRoutes />
      </Router>
    </Provider>
  );
}
