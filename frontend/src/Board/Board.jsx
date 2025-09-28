import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getSocket } from "../socket";
import Card from "../Card/Card.jsx";

export default function Board() {
  const { classId, name } = useSelector((state) => state.student); // changed here
  const [questions, setQuestions] = useState([]);
  const [newQuestionText, setNewQuestionText] = useState("");

  const socket = getSocket();

 useEffect(() => {

  // Server events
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
    setQuestions((prev) =>
      prev.filter((q) => q._id !== deletedQuestion._id)
    );
  });

  socket.on("socketError", ({ message }) => {
    console.error("Socket error:", message);
  });


  return () => {
    socket.off("allQuestionOfthisClass");
    socket.off("questionCreated");
    socket.off("questionUpdated");
    socket.off("questionDeleted");
    socket.off("socketError");
  };
}, [classId, socket]);

  const addQuestion = () => {
    if (!newQuestionText.trim()) return;

    const payload = {
      classId, // changed here
      text: newQuestionText,
      author: name,
      answered: false,
      important: false,
    };

    socket.emit("newQuestion", JSON.stringify(payload));
    setNewQuestionText("");
  };

  const toggleAnswered = (id, currentStatus) => {
    const updatedStatus = !currentStatus;
    setQuestions((prev) =>
      prev.map((q) => (q._id === id ? { ...q, answered: updatedStatus } : q))
    );
    socket.emit("markAnswered", { classId, questionId: id }); // changed here
  };

  const toggleImportant = (id, currentStatus) => {
    const updatedStatus = !currentStatus;
    setQuestions((prev) =>
      prev.map((q) => (q._id === id ? { ...q, important: updatedStatus } : q))
    );
    socket.emit("markImportant", { classId, questionId: id, important: updatedStatus }); // changed here
  };

  const answeredCount = questions.filter((q) => q.answered).length;

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h2>Welcome {name}! Class: {classId}</h2> {/* changed here */}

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
        {questions.map((q) => (
          <Card
            key={q._id} // added key for React list rendering
            text={q.text}
            color={q.color || "#fff"}
            answered={q.answered}
            important={q.important || false}
            onToggle={() => toggleAnswered(q._id, q.answered)}
            onToggleImp={() => toggleImportant(q._id, q.important || false)}
          />
        ))}
      </div>

      <div style={{ marginTop: "20px", fontWeight: "bold" }}>
        Answered: {answeredCount} / {questions.length}
      </div>
    </div>
  );
}
