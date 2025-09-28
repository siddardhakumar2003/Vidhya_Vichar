import { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { getSocket } from "../socket";
import Card from "../Card/Card.jsx";

export default function Board() {
  const { classId, name } = useSelector((state) => state.student);
  const [questions, setQuestions] = useState([]);
  const [newQuestionText, setNewQuestionText] = useState("");
  const [filter, setFilter] = useState("all"); // new filter state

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

    const handleAllQuestions = (data) => {
      const parsed = typeof data === "string" ? JSON.parse(data) : data;
      setQuestions(Array.isArray(parsed.questions) ? parsed.questions : []);
    };

    const handleQuestionCreated = (data) => {
      const question = typeof data === "string" ? JSON.parse(data) : data;
      setQuestions((prev) => [...prev, question]);
    };

    const handleQuestionUpdated = (data) => {
      const updatedQuestion = typeof data === "string" ? JSON.parse(data) : data;
      setQuestions((prev) =>
        Array.isArray(prev)
          ? prev.map((q) => (q._id === updatedQuestion._id ? updatedQuestion : q))
          : []
      );
    };

    const handleQuestionDeleted = (data) => {
      const deletedQuestion = typeof data === "string" ? JSON.parse(data) : data;
      setQuestions((prev) =>
        Array.isArray(prev) ? prev.filter((q) => q._id !== deletedQuestion.questionId) : []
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

  const addQuestion = () => {
    if (!newQuestionText.trim() || !classId) return;

    const payload = {
      classId,
      text: newQuestionText,
      author: name,
      answered: false,
      important: false,
    };

    if (socketRef.current?.connected) {
      socketRef.current.emit("newQuestion", JSON.stringify(payload));
      setNewQuestionText("");
    } else {
      console.error("Socket not connected yet.");
    }
  };

  const toggleAnswered = (id, currentStatus) => {
    const updatedStatus = !currentStatus;

    setQuestions((prev) =>
      Array.isArray(prev)
        ? prev.map((q) =>
            q._id === id ? { ...q, answered: updatedStatus } : q
          )
        : []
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
          important: question.important
        })
      );
    }
  };

  const toggleImportant = (id, currentStatus) => {
    const updatedStatus = !currentStatus;

    setQuestions((prev) =>
      Array.isArray(prev)
        ? prev.map((q) =>
            q._id === id ? { ...q, important: updatedStatus } : q
          )
        : []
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
          important: updatedStatus
        })
      );
    }
  };

  // Filter questions based on selected filter
  const filteredQuestions = questions.filter((q) => {
    if (filter === "important") return q.important;
    if (filter === "answered") return q.answered;
    if (filter === "unanswered") return !q.answered;
    return true; // all
  });

  const answeredCount = Array.isArray(questions)
    ? questions.filter((q) => q.answered).length
    : 0;

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h2>
        Welcome {name || "Student"}! Class: {classId || "N/A"}
      </h2>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Enter question..."
          value={newQuestionText}
          onChange={(e) => setNewQuestionText(e.target.value)}
          style={{ padding: "5px", width: "300px" }}
        />
        <button
          onClick={addQuestion}
          style={{ padding: "5px 10px", marginLeft: "10px" }}
        >
          Add
        </button>
      </div>

      {/* Filter Buttons */}
      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setFilter("all")} style={{ marginRight: "10px" }}>All</button>
        <button onClick={() => setFilter("important")} style={{ marginRight: "10px" }}>Important</button>
        <button onClick={() => setFilter("answered")} style={{ marginRight: "10px" }}>Answered</button>
        <button onClick={() => setFilter("unanswered")}>Unanswered</button>
      </div>

      <div className="board-cards-container">
        {Array.isArray(filteredQuestions) && filteredQuestions.length > 0 ? (
          filteredQuestions.map((q) => (
            <Card
              key={q._id}
              text={q.text}
              color={q.color || "#fff"}
              answered={q.answered}
              important={q.important || false}
              onToggle={() => toggleAnswered(q._id, q.answered)}
              onToggleImp={() => toggleImportant(q._id, q.important || false)}
            />
          ))
        ) : (
          <p>No questions to display.</p>
        )}
      </div>

      <div style={{ marginTop: "20px", fontWeight: "bold" }}>
        Answered: {answeredCount} / {Array.isArray(questions) ? questions.length : 0}
      </div>
    </div>
  );
}
