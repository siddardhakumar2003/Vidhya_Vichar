import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

function StudentPrivateRoute({ children }) {
  const { isAuthenticated, studentId } = useSelector((state) => state.student);

  if (!isAuthenticated) {
    return <Navigate to="/" />; // Redirect to student login page
  }

  // Inject studentId as prop to the child component
  if (!React.isValidElement(children)) return null;

  return React.cloneElement(children, { studentId });
}

export default StudentPrivateRoute;
