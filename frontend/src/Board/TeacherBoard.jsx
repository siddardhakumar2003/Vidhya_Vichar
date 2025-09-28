
import { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { getSocket } from "../socket";
import Card from "../Card/Card.jsx";
import { useNavigate } from "react-router-dom";

function getRandomColor() {
  const r = Math.floor(Math.random() * 156 + 100); 
  const g = Math.floor(Math.random() * 156 + 100);
  const b = Math.floor(Math.random() * 156 + 100);
  return `rgb(${r}, ${g}, ${b})`;
}

export default function TeacherBoard() {
  const navigate = useNavigate();
  const { username, classId } = useSelector((state) => state.teacher);
  const [questions, setQuestions] = useState([]);
  const [filter, setFilter] = useState("all");
  const socketRef = useRef(null);

  useEffect(() => {
    if (!classId) return;

    const socket = getSocket();
    socketRef.current = socket;

    const handleJoinClass = () => {
      socket.emit("joinClass", JSON.stringify({ classId }));
    };

    if (!socket.connected) {
      socket.connect();
      socket.once("connect", handleJoinClass);
    } else {
      handleJoinClass();
    }

    const parseData = (data) =>
      typeof data === "string" ? JSON.parse(data) : data;

    const handleAllQuestions = (data) => {
      const parsed = parseData(data);
      if (Array.isArray(parsed.questions)) {
        setQuestions(
          parsed.questions.map((q) => ({
            ...q,
            color: q.color || getRandomColor(),
          }))
        );
      }
    };

    const handleQuestionCreated = (data) => {
      const question = parseData(data);
      setQuestions((prev) => [
        ...prev,
        { ...question, color: question.color || getRandomColor() },
      ]);
    };

    const handleQuestionUpdated = (data) => {
      const updatedQuestion = parseData(data);
      setQuestions((prev) =>
        prev.map((q) =>
          q._id === updatedQuestion._id
            ? { ...q, ...updatedQuestion, color: q.color || getRandomColor() }
            : q
        )
      );
    };

    const handleQuestionDeleted = (data) => {
      const deletedQuestion = parseData(data);
      setQuestions((prev) =>
        prev.filter((q) => q._id !== deletedQuestion.questionId)
      );
    };

    const handleSocketError = ({ message }) => {
      console.error("Socket error:", message);
    };

    socket.on("allQuestionOfthisClass", handleAllQuestions);
    socket.on("questionCreated", handleQuestionCreated);
    socket.on("questionUpdated", handleQuestionUpdated);
    socket.on("questionDeleted", handleQuestionDeleted);
    socket.on("socketError", handleSocketError);

    return () => {
      socket.off("connect", handleJoinClass);
      socket.off("allQuestionOfthisClass", handleAllQuestions);
      socket.off("questionCreated", handleQuestionCreated);
      socket.off("questionUpdated", handleQuestionUpdated);
      socket.off("questionDeleted", handleQuestionDeleted);
      socket.off("socketError", handleSocketError);
    };
  }, [classId]);

  const toggleAnswered = (id, currentStatus) => {
    const updatedStatus = !currentStatus;
    setQuestions((prev) =>
      prev.map((q) =>
        q._id === id ? { ...q, answered: updatedStatus } : q
      )
    );

    const question = questions.find((q) => q._id === id);
    if (socketRef.current?.connected && question) {
      socketRef.current.emit(
        "updateQuestionStatus",
        JSON.stringify({
          classId,
          questionId: id,
          text: question.text,
          answered: updatedStatus,
          important: question.important,
        })
      );
    }
  };

  const toggleImportant = (id, currentStatus) => {
    const updatedStatus = !currentStatus;
    setQuestions((prev) =>
      prev.map((q) =>
        q._id === id ? { ...q, important: updatedStatus } : q
      )
    );

    const question = questions.find((q) => q._id === id);
    if (socketRef.current?.connected && question) {
      socketRef.current.emit(
        "updateQuestionStatus",
        JSON.stringify({
          classId,
          questionId: id,
          text: question.text,
          answered: question.answered,
          important: updatedStatus,
        })
      );
    }
  };

  const deleteQuestion = (id) => {
    const question = questions.find((q) => q._id === id);
    if (!question) return;

    if (socketRef.current?.connected) {
      socketRef.current.emit(
        "deleteQuestion",
        JSON.stringify({
          classId,
          questionId: id,
        })
      );
    }
  };

  const filteredQuestions = questions.filter((q) => {
    if (filter === "important") return q.important;
    if (filter === "answered") return q.answered;
    if (filter === "unanswered") return !q.answered;
    return true;
  });

  const answeredCount = questions.filter((q) => q.answered).length;

  const handleLogout = () => {
    if (socketRef.current?.connected) {
      socketRef.current.disconnect();
    }
    navigate("/teacher-dashboard");
  };

  return (
    <div className="min-h-screen bg-blue-100 p-6 font-sans">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-blue-800 mb-6 text-center">
          Teacher: {username || "Teacher"} | Class: {classId || "N/A"}
        </h2>

        <div className="flex justify-center mb-6">
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Leave Class
          </button>
        </div>

        <div className="flex flex-wrap gap-3 justify-center mb-6">
          {["all", "important", "answered", "unanswered"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-semibold border transition ${
                filter === f
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-blue-700 border-blue-400 hover:bg-blue-200"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((q) => (
              <Card
                key={q._id}
                text={q.text}
                color={q.color}
                answered={q.answered}
                important={q.important || false}
                onToggle={() => toggleAnswered(q._id, q.answered)}
                onToggleImp={() => toggleImportant(q._id, q.important || false)}
                onDelete={() => deleteQuestion(q._id)}
                isInstructor={true}
              />
            ))
          ) : (
            <p className="text-center text-gray-600 col-span-full">
              No questions to display.
            </p>
          )}
        </div>

        <div className="mt-6 text-center font-semibold text-blue-700">
          Answered: {answeredCount} / {questions.length}
        </div>
      </div>
    </div>
  );
}


