import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginTeacher, clearError } from "../redux/teacherSlice";
import "./TeacherLogin.css";

function TeacherLogin() {
  const [email, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { error, loading, isAuthenticated } = useSelector((state) => state.teacher);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginTeacher({ email, password }));
  };

  // Redirect when login is successful
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/teacher-dashboard");
    }
  }, [isAuthenticated, navigate]);

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", textAlign: "center" }}>
      <h2>Teacher Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Email"
          value={email}
          onChange={(e) => {
            setUsername(e.target.value);
            if (error) dispatch(clearError());
          }}
          style={{ padding: "10px", width: "100%", marginBottom: "10px" }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) dispatch(clearError());
          }}
          style={{ padding: "10px", width: "100%", marginBottom: "10px" }}
        />
        <button
          type="submit"
          style={{ padding: "10px 20px", width: "100%" }}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
    </div>
  );
}

export default TeacherLogin;
