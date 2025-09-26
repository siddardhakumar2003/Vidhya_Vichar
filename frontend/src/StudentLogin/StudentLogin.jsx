import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setStudent, clearError, joinClass } from "../redux/studentSlice";

function StudentLogin() {
  const [name, setName] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const dispatch = useDispatch();
  const { error, loading } = useSelector((state) => state.student);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !accessCode.trim()) return;

    // Save name and access code in Redux
    dispatch(setStudent({ name, accessCode }));

    // Optional: send to backend
    dispatch(joinClass({ name, accessCode }));
  };

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", textAlign: "center" }}>
      <h2>Student Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) dispatch(clearError());
          }}
          style={{ padding: "10px", width: "100%", marginBottom: "10px" }}
        />
        <input
          type="text"
          placeholder="Enter class access code"
          value={accessCode}
          onChange={(e) => {
            setAccessCode(e.target.value);
            if (error) dispatch(clearError());
          }}
          style={{ padding: "10px", width: "100%", marginBottom: "10px" }}
        />
        <button type="submit" style={{ padding: "10px 20px", width: "100%" }} disabled={loading}>
          {loading ? "Joining..." : "Join Class"}
        </button>
      </form>
      {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
    </div>
  );
}

export default StudentLogin;
