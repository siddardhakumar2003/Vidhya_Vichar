

import { useEffect, useState } from "react";
import { getSocket } from "../socket";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { joinClassTeacher, logout } from "../redux/teacherSlice";
import { useNavigate } from "react-router-dom";

const BASIC_URL = "http://localhost:5001"; 

function TeacherDashboard() {
  const navigate = useNavigate();
  const socket = getSocket();
  const dispatch = useDispatch();

  const { username, isAuthenticated } = useSelector((state) => state.teacher);

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [joinClassId, setJoinClassId] = useState("");
  const [newClassId, setNewClassId] = useState(null);
  const [newClassName, setNewClassName] = useState("");

  const name = username;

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

        const { data: classesData } = await axios.get(
          `${BASIC_URL}/api/class/${instructorId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!classesData?.classes || !Array.isArray(classesData.classes)) {
          setClasses([]);
          setLoading(false);
          return;
        }

        const classesWithQuestions = await Promise.all(
          classesData.classes.map(async (cls) => {
            try {
              const { data: questionsData } = await axios.get(
                `${BASIC_URL}/api/class/${cls.accessCode}/allQuestion`,
                { headers: { Authorization: `Bearer ${token}` } }
              );
              return { ...cls, doubts: questionsData.questions || [] };
            } catch (err) {
              if (err.response?.status === 404) return { ...cls, doubts: [] };
              console.error(
                `Error fetching questions for class ${cls.accessCode}:`,
                err
              );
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

    if (isAuthenticated) fetchClassesAndQuestions();
  }, [isAuthenticated]);

  const handleJoinClass = () => {
    if (!joinClassId.trim()) return;
    const classId = joinClassId;
    if (!socket.connected) socket.connect();
    dispatch(joinClassTeacher({ name, classId }));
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

  const handleLogout = () => {
    localStorage.removeItem("token"); 
    dispatch(logout()); 
    navigate("/teacher/login");
  };

  if (!isAuthenticated) return null;
  if (loading)
    return <p className="text-center text-blue-700 mt-10">Loading classes...</p>;

  return (
    <div className="min-h-screen bg-blue-50 p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-blue-800">Your Classes & Doubts</h2>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>

        <div className="flex flex-wrap gap-3 mb-6 justify-center">
          <input
            type="text"
            placeholder="Enter Class ID to join as student"
            value={joinClassId}
            onChange={(e) => setJoinClassId(e.target.value)}
            className="px-4 py-2 rounded-l-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleJoinClass}
            className="px-4 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition"
          >
            Join Class
          </button>
        </div>

        <div className="flex flex-wrap gap-3 mb-6 justify-center">
          <input
            type="text"
            placeholder="Enter new Class Name"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
            className="px-4 py-2 rounded-l-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleCreateClass}
            className="px-4 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition"
          >
            Create Class
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 p-3 mb-6 rounded-lg">
            <strong>Error:</strong> {error}
          </div>
        )}

        {newClassId && (
          <div className="bg-green-100 border border-green-400 text-green-700 p-3 mb-6 rounded-lg">
            <strong>New Class Created!</strong> Access Code: {newClassId}
          </div>
        )}

        {classes.length === 0 ? (
          <p className="text-center text-gray-600">No classes found</p>
        ) : (
          classes.map((cls) => (
            <div
              key={cls._id || cls.accessCode}
              className="bg-gradient-to-br from-blue-50 to-white border border-blue-200 rounded-2xl p-6 mb-6 shadow-lg hover:shadow-xl transition-transform transform hover:-translate-y-1"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-blue-800">{cls.className}</h3>
                <span className="text-sm font-medium text-blue-600 bg-blue-100 px-3 py-1 rounded-full">
                  Code: {cls.accessCode || "N/A"}
                </span>
              </div>

              <h4 className="text-lg font-semibold text-blue-700 mb-3">Student Doubts:</h4>

              {cls.doubts && cls.doubts.length > 0 ? (
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  {cls.doubts.map((doubt, idx) => (
                    <li key={idx} className="bg-blue-50 px-3 py-2 rounded-lg shadow-sm">
                      <strong className="text-blue-800">{doubt.author}:</strong> {doubt.text}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 italic">No doubts submitted yet</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default TeacherDashboard;

