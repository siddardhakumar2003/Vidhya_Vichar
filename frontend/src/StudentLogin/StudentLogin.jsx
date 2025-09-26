import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { joinClass } from "../redux/studentSlice";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, isAuthenticated } = useSelector((state) => state.student);

  const [name, setName] = useState("");
  const [classCode, setClassCode] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(joinClass({ name, classCode }));
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/board"); // redirect to Board page
    }
  }, [isAuthenticated, navigate]);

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
          <label>Access Code:</label>
          <input
            type="text"
            value={classCode}
            onChange={(e) => setClassCode(e.target.value)}
            required
          />
        </div>
        <button type="submit">Join</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
