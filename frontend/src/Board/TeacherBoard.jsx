import { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { getSocket } from "../socket";
import Card from "../Card/Card.jsx";

export default function TeacherBoard() {
  const { username, classId } = useSelector((state) => state.teacher);
  const [questions, setQuestions] = useState([]);
  const [filter, setFilter] = useState("all"); // filter state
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

    const parseData = (data) => (typeof data === "string" ? JSON.parse(data) : data);

    const handleAllQuestions = (data) => {
      const parsed = parseData(data);
      setQuestions(Array.isArray(parsed.questions) ? parsed.questions : []);
    };

    const handleQuestionCreated = (data) => {
      const question = parseData(data);
      setQuestions((prev) => [...prev, question]);
    };

    const handleQuestionUpdated = (data) => {
      const updatedQuestion = parseData(data);
      setQuestions((prev) =>
        prev.map((q) => (q._id === updatedQuestion._id ? updatedQuestion : q))
      );
    };

    const handleQuestionDeleted = (data) => {
  const deletedQuestion = parseData(data);
  console.log("Deleted question payload:", deletedQuestion);
  setQuestions((prev) => prev.filter((q) => q._id !== deletedQuestion.questionId));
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
      prev.map((q) => (q._id === id ? { ...q, answered: updatedStatus } : q))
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
      prev.map((q) => (q._id === id ? { ...q, important: updatedStatus } : q))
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

  // Filter questions based on selected filter
  const filteredQuestions = questions.filter((q) => {
    if (filter === "important") return q.important;
    if (filter === "answered") return q.answered;
    if (filter === "unanswered") return !q.answered;
    return true; // all
  });

  const answeredCount = questions.filter((q) => q.answered).length;

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h2>
        Teacher: {username || "Teacher"} | Class: {classId || "N/A"}
      </h2>

      {/* Filter Buttons */}
      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setFilter("all")} style={{ marginRight: "10px" }}>All</button>
        <button onClick={() => setFilter("important")} style={{ marginRight: "10px" }}>Important</button>
        <button onClick={() => setFilter("answered")} style={{ marginRight: "10px" }}>Answered</button>
        <button onClick={() => setFilter("unanswered")}>Unanswered</button>
      </div>

      <div className="board-cards-container">
        {filteredQuestions.length > 0 ? (
          filteredQuestions.map((q) => (
            <Card
              key={q._id}
              text={q.text}
              color={q.color || "#fff"}
              answered={q.answered}
              important={q.important || false}
              onToggle={() => toggleAnswered(q._id, q.answered)}
              onToggleImp={() => toggleImportant(q._id, q.important || false)}
              onDelete={() => deleteQuestion(q._id)}
            />
          ))
        ) : (
          <p>No questions to display.</p>
        )}
      </div>

      <div style={{ marginTop: "20px", fontWeight: "bold" }}>
        Answered: {answeredCount} / {questions.length}
      </div>
    </div>
  );
}
