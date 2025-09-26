import { useEffect, useState } from "react";
import axios from "axios";
import Card from "./Card/Card.jsx";

function Board() {
  const [questions, setQuestions] = useState([]);

  // fetch questions from backend
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await axios.get("/api/questions");
        setQuestions(res.data);
      } catch (err) {
        console.error("Error fetching questions:", err);
      }
    };
    fetchQuestions();
  }, []);

  // toggle answered status
  const toggleAnswered = async (id, currentStatus) => {
    try {
      const res = await axios.patch(`/api/questions/${id}`, {
        answered: !currentStatus,
      });
      // update local state
      setQuestions((prev) =>
        prev.map((q) => (q._id === id ? res.data : q))
      );
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  return (
    <div className="board-container">
  {questions.map((q) => (
    <Card
      key={q._id}
      text={q.text}
      color={q.color}
      answered={q.answered}
      onToggle={() => toggleAnswered(q._id, q.answered)}
    />
    ))}
    </div>);
}

export default Board;
