import { useEffect, useState } from "react";
import { getSocket } from "../socket";
import {jwtDecode} from "jwt-decode";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { joinClassTeacher } from "../redux/teacherSlice";
import { useNavigate } from "react-router-dom";

const BASIC_URL = "http://localhost:5001"; // backend URL

function TeacherDashboard() {
  const navigate = useNavigate();
  const socket = getSocket();

  const dispatch = useDispatch();
  // 🔹 Redux auth state
  const { username,isAuthenticated } = useSelector((state) => state.teacher);

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [joinClassId, setJoinClassId] = useState("");
  const [newClassId, setNewClassId] = useState(null);
  const [newClassName, setNewClassName] = useState("");
  const name=username;
  // 🔹 Authentication check
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/teacher/login");
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const fetchClassesAndQuestions = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("No auth token found");

        const decoded = jwtDecode(token);
        const instructorId = decoded.id;

        // Fetch classes
        const { data: classesData } = await axios.get(
          `${BASIC_URL}/api/class/${instructorId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        // Fetch questions for each class
        const classesWithQuestions = await Promise.all(
          classesData.classes.map(async (cls) => {
            try {
              const { data: questionsData } = await axios.get(
                `${BASIC_URL}/api/class/questions/${cls.accessCode}`,
                { headers: { Authorization: `Bearer ${token}` } }
              );
              return { ...cls, doubts: questionsData.questions || [] };
            } catch (err) {
              console.error(`Error fetching questions for class ${cls.accessCode}:`, err);
              return { ...cls, doubts: [] };
            }
          })
        );

        setClasses(classesWithQuestions);
      } catch (err) {
        console.error("Error fetching classes:", err);
        const msg =
          err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Unknown error";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

      fetchClassesAndQuestions();
  }, [isAuthenticated]);

  const handleJoinClass = () => {
  if (!joinClassId.trim()) return;
    let classId=joinClassId;
  if (!socket.connected) socket.connect();
    dispatch(joinClassTeacher({name, classId }));


  // Navigate to board
  if(joinClassId)
    navigate("/teacher-board");
  };

  const handleCreateClass = async () => {
    
    if (!newClassName.trim()) {
      setError("Class name cannot be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No auth token found");

      const decoded = jwtDecode(token);
      const instructorId = decoded.id;

      const { data } = await axios.post(
        `${BASIC_URL}/api/class`,
        { className: newClassName, instructorId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data?.accessCode) {
        setNewClassId(data.accessCode);
        setClasses((prev) => [
          ...prev,
          { className: newClassName, accessCode: data.accessCode, doubts: [] },
        ]);
        setNewClassName("");
        setError(null);
      } else {
        setError("Failed to create class");
      }
    } catch (err) {
      console.error("Error creating class:", err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Unknown error";
      setError(msg);
    }
  };

  if (!isAuthenticated) return null; // don't render until auth check
  if (loading) return <p>Loading classes...</p>;

  return (
    <div style={{ maxWidth: "800px", margin: "50px auto" }}>
      <h2>Your Classes & Doubts</h2>

      {/* Join Class Section */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Enter Class ID to join as student"
          value={joinClassId}
          onChange={(e) => setJoinClassId(e.target.value)}
          style={{ padding: "5px", width: "250px" }}
        />
        <button
          onClick={handleJoinClass}
          style={{ padding: "5px 10px", marginLeft: "10px" }}
        >
          Join Class
        </button>
      </div>

      {/* Create Class Section */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Enter new Class Name"
          value={newClassName}
          onChange={(e) => setNewClassName(e.target.value)}
          style={{ padding: "5px", width: "250px" }}
        />
        <button
          onClick={handleCreateClass}
          style={{ padding: "5px 10px", marginLeft: "10px" }}
        >
          Create Class
        </button>
      </div>

      {/* Error Section */}
      {error && (
        <div
          style={{
            backgroundColor: "#ffe5e5",
            border: "1px solid #ff0000",
            padding: "10px",
            marginBottom: "20px",
            borderRadius: "5px",
            color: "#900",
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* New Class Created Section */}
      {newClassId && (
        <div
          style={{
            backgroundColor: "#e5ffe5",
            border: "1px solid #00aa00",
            padding: "10px",
            marginBottom: "20px",
            borderRadius: "5px",
            color: "#060",
          }}
        >
          <strong>New Class Created!</strong> Access Code: {newClassId}
        </div>
      )}

      {/* Classes List */}
      {classes.length === 0 ? (
        <p>No classes found</p>
      ) : (
        classes.map((cls) => (
          <div
            key={cls._id || cls.accessCode}
            style={{
              border: "1px solid #ccc",
              padding: "20px",
              marginBottom: "20px",
              borderRadius: "10px",
            }}
          >
            <h3>{cls.className}</h3>
            <p>
              <strong>Class Code:</strong> {cls.accessCode || "N/A"}
            </p>
            <h4>Student Doubts:</h4>
            {cls.doubts && cls.doubts.length > 0 ? (
              <ul>
                {cls.doubts.map((doubt, idx) => (
                  <li key={idx}>
                    <strong>{doubt.studentName}:</strong> {doubt.question}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No doubts submitted yet</p>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default TeacherDashboard;
