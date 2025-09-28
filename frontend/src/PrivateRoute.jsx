import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

function PrivateRoute({ children }) {
  const { isAuthenticated, classCode } = useSelector((state) => state.teacher);

  if (!isAuthenticated) {
    return <Navigate to="/teacher" />;
  }

  // Inject classCode as classId prop to BoardPage
  if (!React.isValidElement(children)) return null;

  return React.cloneElement(children, { classId: classCode });
}

export default PrivateRoute;
