import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000"); // backend URL

function Board({ accessCode }) {
  const [questions, setQuestions] = useState([]);
  const [newQuestionText, setNewQuestionText] = useState("");

  // Join class and listen for updates
  useEffect(() => {
    socket.emit("joinClass", { classCode: accessCode });

    socket.on("initialQuestions", (data) => setQuestions(data));
    socket.on("questionCreated", (question) => {
  setQuestions((prev) => [...prev, question]);
});
    socket.on("updateQuestion", (updated) => {
      setQuestions((prev) =>
        prev.map((q) => (q._id === updated._id ? { ...q, ...updated } : q))
      );
    });

    return () => {
      socket.off("initialQuestions");
      socket.off("newQuestion");
      socket.off("updateQuestion");
    };
  }, [accessCode]);

  // Add new question
  const addQuestion = () => {
    if (!newQuestionText.trim()) return;
    socket.emit("newQuestion", { classId: accessCode, text: newQuestionText });
    setNewQuestionText("");
  };

  // Toggle answered
  const toggleAnswered = (id, currentStatus) => {
    const updatedStatus = !currentStatus;
    setQuestions((prev) =>
      prev.map((q) => (q._id === id ? { ...q, answered: updatedStatus } : q))
    );
    socket.emit("markAnswered", { classId: accessCode, questionId: id, answered: updatedStatus });
  };

  // Toggle important
  const toggleImportant = (id, currentStatus) => {
    const updatedStatus = !currentStatus;
    setQuestions((prev) =>
      prev.map((q) => (q._id === id ? { ...q, important: updatedStatus } : q))
    );
    socket.emit("markImportant", { classId: accessCode, questionId: id, important: updatedStatus });
  };

  const answeredCount = questions.filter((q) => q.answered).length;

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h2>Class: {accessCode}</h2>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Enter question..."
          value={newQuestionText}
          onChange={(e) => setNewQuestionText(e.target.value)}
          style={{ padding: "5px", width: "300px" }}
        />
        <button onClick={addQuestion} style={{ padding: "5px 10px", marginLeft: "10px" }}>
          Add
        </button>
      </div>

      <div>
        {questions.map((q) => (
          <div
            key={q._id}
            style={{
              padding: "10px",
              marginBottom: "10px",
              border: "1px solid #ccc",
              borderRadius: "5px",
              backgroundColor: q.answered ? "#e0ffe0" : "#fff",
            }}
          >
            <strong>{q.text}</strong> <span style={{ color: q.color }}>({q.color})</span>
            {q.important && <span style={{ color: "red", marginLeft: "10px" }}>★ Important</span>}
            <div style={{ marginTop: "5px" }}>
              <button onClick={() => toggleAnswered(q._id, q.answered)}>
                {q.answered ? "Mark Unanswered" : "Mark Answered"}
              </button>
              <button onClick={() => toggleImportant(q._id, q.important)} style={{ marginLeft: "10px" }}>
                {q.important ? "Remove Important" : "Mark Important"}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "20px", fontWeight: "bold" }}>
        Answered: {answeredCount} / {questions.length}
      </div>
    </div>
  );
}

export default Board;
