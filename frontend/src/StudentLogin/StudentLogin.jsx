import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { joinClass, clearError } from "../redux/studentSlice";
import { useNavigate } from "react-router-dom";
import "./StudentLogin.css";

function StudentLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, isAuthenticated, loading } = useSelector((state) => state.student);

  const [name, setName] = useState("");
  const [classId, setClassId] = useState(""); // changed from classCode

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(joinClass({ name, classId })); // changed to classId
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/board");
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    // Clear error when user starts typing
    if (error) dispatch(clearError());
  }, [name, classId, dispatch]); // changed from classCode

  return (
    <div className="login-container">
      <h2>Join Class</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Name:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Class ID:</label> {/* updated label */}
          <input
            type="text"
            value={classId} // changed from classCode
            onChange={(e) => setClassId(e.target.value)} // changed from setClassCode
            required
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Joining..." : "Join"}
        </button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export default StudentLogin;
