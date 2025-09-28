import { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { getSocket } from "../socket";
import Card from "../Card/Card.jsx";

export default function Board() {
  const { classId, name } = useSelector((state) => state.student);
  const [questions, setQuestions] = useState([]);
  const [newQuestionText, setNewQuestionText] = useState("");

  const socketRef = useRef(null);

  useEffect(() => {
    if (!classId) return; // Wait until classId is available

    const socket = getSocket();
    socketRef.current = socket;

    if (!socket.connected) socket.connect();

    // Socket event listeners
    socket.on("allQuestionOfthisClass", (data) => setQuestions(data));

    socket.on("questionCreated", (question) =>
      setQuestions((prev) => [...prev, question])
    );

    socket.on("questionUpdated", (updatedQuestion) => {
      setQuestions((prev) =>
        prev.map((q) =>
          q._id === updatedQuestion._id ? { ...q, ...updatedQuestion } : q
        )
      );
    });

    socket.on("questionDeleted", (deletedQuestion) => {
      setQuestions((prev) => prev.filter((q) => q._id !== deletedQuestion._id));
    });

    socket.on("socketError", ({ message }) => {
      console.error("Socket error:", message);
    });

    // Cleanup on unmount
    return () => {
      socket.off("allQuestionOfthisClass");
      socket.off("questionCreated");
      socket.off("questionUpdated");
      socket.off("questionDeleted");
      socket.off("socketError");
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
      prev.map((q) => (q._id === id ? { ...q, answered: updatedStatus } : q))
    );

    if (socketRef.current?.connected) {
      socketRef.current.emit("markAnswered", { classId, questionId: id });
    }
  };

  const toggleImportant = (id, currentStatus) => {
    const updatedStatus = !currentStatus;
    setQuestions((prev) =>
      prev.map((q) => (q._id === id ? { ...q, important: updatedStatus } : q))
    );

    if (socketRef.current?.connected) {
      socketRef.current.emit("markImportant", {
        classId,
        questionId: id,
        important: updatedStatus,
      });
    }
  };

  const answeredCount = questions.filter((q) => q.answered).length;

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

      <div className="board-cards-container">
        {questions && questions.length > 0 ? (
          questions.map((q) => (
            <Card
              key={q._id}
              text={q.text}
              color={q.color || "#fff"}
              answered={q.answered}
              important={q.important || false}
              onToggle={() => toggleAnswered(q._id, q.answered)}
              onToggleImp={() =>
                toggleImportant(q._id, q.important || false)
              }
            />
          ))
        ) : (
          <p>No questions yet.</p>
        )}
      </div>

      <div style={{ marginTop: "20px", fontWeight: "bold" }}>
        Answered: {answeredCount} / {questions.length}
      </div>
    </div>
  );
}
