import { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { getSocket } from "../socket";
import Card from "../Card/Card.jsx";

export default function TeacherBoard() {
  const { username, classId } = useSelector((state) => state.teacher);
  const [questions, setQuestions] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!classId) return; // Wait until classId is available

    const socket = getSocket();
    socketRef.current = socket;

    if (!socket.connected) socket.connect();

    // Request all questions initially
    socket.emit("getAllQuestions", { classId });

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
      setQuestions((prev) => prev.filter((q) => q._id !== deletedQuestion._id));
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
  }, [classId]);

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
        Teacher: {username || "Teacher"} | Class: {classId || "N/A"}
      </h2>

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
              onToggleImp={() => toggleImportant(q._id, q.important || false)}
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
