import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import StudentLogin from "./StudentLogin/StudentLogin.jsx";
import TeacherLogin from "./TeacherLogin/TeacherLogin.jsx";
import Board from "./Board/Board.jsx";

function App() {
  const studentAccessCode = useSelector((state) => state.student.joinedClass || state.student.accessCode);
  const teacherClassInfo = useSelector((state) => state.auth.classInfo);
  const teacherAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  return (
    <Router>
      <Routes>
        {/* Student route */}
        <Route
          path="/"
          element={
            studentAccessCode ? (
              <Board accessCode={studentAccessCode} />
            ) : (
              <StudentLogin />
            )
          }
        />

        {/* Teacher route */}
        <Route
          path="/teacher"
          element={
            teacherAuthenticated && teacherClassInfo ? (
              <Board accessCode={teacherClassInfo} />
            ) : (
              <TeacherLogin />
            )
          }
        />

        {/* Redirect unknown routes */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
