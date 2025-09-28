
// import { useEffect, useState, useRef } from "react";
// import { useSelector } from "react-redux";
// import { getSocket } from "../socket";
// import Card from "../Card/Card.jsx";

// // Generate a random pastel color
// function getRandomColor() {
//   const r = Math.floor(Math.random() * 156 + 100); // 100-255
//   const g = Math.floor(Math.random() * 156 + 100);
//   const b = Math.floor(Math.random() * 156 + 100);
//   return `rgb(${r}, ${g}, ${b})`;
// }

// export default function Board() {
//   const { classId, name } = useSelector((state) => state.student);
//   const [questions, setQuestions] = useState([]);
//   const [newQuestionText, setNewQuestionText] = useState("");
//   const [filter, setFilter] = useState("all");
//   const socketRef = useRef(null);

//   useEffect(() => {
//     if (!classId) return;

//     const socket = getSocket();
//     socketRef.current = socket;

//     const handleJoinClass = () => {
//       socket.emit("joinClass", JSON.stringify({ classId }));
//     };

//     if (!socket.connected) {
//       socket.connect();
//       socket.once("connect", handleJoinClass);
//     } else {
//       handleJoinClass();
//     }

//     const parseData = (data) => (typeof data === "string" ? JSON.parse(data) : data);

//     const handleAllQuestions = (data) => {
//       const parsed = parseData(data);
//       const questionsWithColor = (Array.isArray(parsed.questions) ? parsed.questions : []).map(
//         (q) => ({ ...q, color: q.color || getRandomColor() })
//       );
//       setQuestions(questionsWithColor);
//     };

//     const handleQuestionCreated = (data) => {
//       const question = parseData(data);
//       question.color = question.color || getRandomColor();
//       setQuestions((prev) => [...prev, question]);
//     };

//     const handleQuestionUpdated = (data) => {
//       const updatedQuestion = parseData(data);
//       setQuestions((prev) =>
//         Array.isArray(prev)
//           ? prev.map((q) =>
//               q._id === updatedQuestion._id
//                 ? { ...updatedQuestion, color: q.color || getRandomColor() }
//                 : q
//             )
//           : []
//       );
//     };

//     const handleQuestionDeleted = (data) => {
//       const deletedQuestion = parseData(data);
//       setQuestions((prev) =>
//         Array.isArray(prev) ? prev.filter((q) => q._id !== deletedQuestion.questionId) : []
//       );
//     };

//     socket.on("allQuestionOfthisClass", handleAllQuestions);
//     socket.on("questionCreated", handleQuestionCreated);
//     socket.on("questionUpdated", handleQuestionUpdated);
//     socket.on("questionDeleted", handleQuestionDeleted);

//     return () => {
//       socket.off("connect", handleJoinClass);
//       socket.off("allQuestionOfthisClass", handleAllQuestions);
//       socket.off("questionCreated", handleQuestionCreated);
//       socket.off("questionUpdated", handleQuestionUpdated);
//       socket.off("questionDeleted", handleQuestionDeleted);
//     };
//   }, [classId]);

//   const addQuestion = () => {
//     if (!newQuestionText.trim() || !classId) return;

//     const payload = {
//       classId,
//       text: newQuestionText,
//       author: name,
//       answered: false,
//       important: false,
//       color: getRandomColor(),
//     };

//     if (socketRef.current?.connected) {
//       socketRef.current.emit("newQuestion", JSON.stringify(payload));
//       setNewQuestionText("");
//     }
//   };

//   const toggleAnswered = (id, currentStatus) => {
//     const updatedStatus = !currentStatus;
//     setQuestions((prev) =>
//       prev.map((q) => (q._id === id ? { ...q, answered: updatedStatus } : q))
//     );

//     const question = questions.find((q) => q._id === id);
//     if (socketRef.current?.connected && question) {
//       socketRef.current.emit(
//         "updateQuestionStatus",
//         JSON.stringify({
//           classId,
//           questionId: id,
//           text: question.text,
//           answered: updatedStatus,
//           important: question.important,
//           color: question.color,
//         })
//       );
//     }
//   };

//   const toggleImportant = (id, currentStatus) => {
//     const updatedStatus = !currentStatus;
//     setQuestions((prev) =>
//       prev.map((q) => (q._id === id ? { ...q, important: updatedStatus } : q))
//     );

//     const question = questions.find((q) => q._id === id);
//     if (socketRef.current?.connected && question) {
//       socketRef.current.emit(
//         "updateQuestionStatus",
//         JSON.stringify({
//           classId,
//           questionId: id,
//           text: question.text,
//           answered: question.answered,
//           important: updatedStatus,
//           color: question.color,
//         })
//       );
//     }
//   };

//   const filteredQuestions = questions.filter((q) => {
//     if (filter === "important") return q.important;
//     if (filter === "answered") return q.answered;
//     if (filter === "unanswered") return !q.answered;
//     return true;
//   });

//   const answeredCount = questions.filter((q) => q.answered).length;

//   return (
//     <div className="min-h-screen bg-blue-100 p-6 font-sans">
//       <div className="max-w-5xl mx-auto">
//         <h2 className="text-3xl font-bold text-center text-blue-800 mb-6">
//           Welcome {name || "Student"}! Class: {classId || "N/A"}
//         </h2>

//         {/* Input & Add Button */}
//         <div className="flex mb-6">
//           <input
//             type="text"
//             placeholder="Enter your question..."
//             value={newQuestionText}
//             onChange={(e) => setNewQuestionText(e.target.value)}
//             className="flex-1 px-4 py-2 border rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//           />
//           <button
//             onClick={addQuestion}
//             className="px-4 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition"
//           >
//             Add
//           </button>
//         </div>

//         {/* Filter Buttons */}
//         <div className="flex gap-3 mb-6 flex-wrap justify-center">
//           {["all", "important", "answered", "unanswered"].map((f) => (
//             <button
//               key={f}
//               onClick={() => setFilter(f)}
//               className={`px-4 py-2 rounded-lg font-semibold transition ${
//                 filter === f
//                   ? "bg-blue-600 text-white border border-blue-600"
//                   : "bg-white text-blue-700 border border-blue-400 hover:bg-blue-200"
//               }`}
//             >
//               {f.charAt(0).toUpperCase() + f.slice(1)}
//             </button>
//           ))}
//         </div>

//         {/* Cards */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {filteredQuestions.length > 0 ? (
//             filteredQuestions.map((q) => (
//               <Card
//                 key={q._id}
//                 text={q.text}
//                 color={q.color}
//                 answered={q.answered}
//                 important={q.important || false}
//                 onToggle={() => toggleAnswered(q._id, q.answered)}
//                 onToggleImp={() => toggleImportant(q._id, q.important || false)}
//                 onDelete={() => {}}
//               />
//             ))
//           ) : (
//             <p className="text-center text-gray-600 col-span-full">
//               No questions to display.
//             </p>
//           )}
//         </div>

//         {/* Answered Count */}
//         <div className="mt-6 text-center font-semibold text-blue-700">
//           Answered: {answeredCount} / {questions.length}
//         </div>
//       </div>
//     </div>
//   );
// }
import { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getSocket } from "../socket";
import Card from "../Card/Card.jsx";
import { logout } from "../redux/studentSlice.js";

function getRandomColor() {
  const r = Math.floor(Math.random() * 156 + 100);
  const g = Math.floor(Math.random() * 156 + 100);
  const b = Math.floor(Math.random() * 156 + 100);
  return `rgb(${r}, ${g}, ${b})`;
}

export default function Board() {
  const dispatch = useDispatch();
  const { classId, name } = useSelector((state) => state.student);
  const [questions, setQuestions] = useState([]);
  const [newQuestionText, setNewQuestionText] = useState("");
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

    const parseData = (data) => (typeof data === "string" ? JSON.parse(data) : data);

    const handleAllQuestions = (data) => {
      const parsed = parseData(data);
      const questionsWithColor = (Array.isArray(parsed.questions) ? parsed.questions : []).map(
        (q) => ({ ...q, color: q.color || getRandomColor() })
      );
      setQuestions(questionsWithColor);
    };

    const handleQuestionCreated = (data) => {
      const question = parseData(data);
      question.color = question.color || getRandomColor();
      setQuestions((prev) => [...prev, question]);
    };

    const handleQuestionUpdated = (data) => {
      const updatedQuestion = parseData(data);
      setQuestions((prev) =>
        Array.isArray(prev)
          ? prev.map((q) =>
              q._id === updatedQuestion._id
                ? { ...updatedQuestion, color: q.color || getRandomColor() }
                : q
            )
          : []
      );
    };

    const handleQuestionDeleted = (data) => {
      const deletedQuestion = parseData(data);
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
      color: getRandomColor(),
    };

    if (socketRef.current?.connected) {
      socketRef.current.emit("newQuestion", JSON.stringify(payload));
      setNewQuestionText("");
    }
  };

  const toggleAnswered = (id, currentStatus) => {
    const updatedStatus = !currentStatus;
    setQuestions((prev) =>
      Array.isArray(prev)
        ? prev.map((q) => (q._id === id ? { ...q, answered: updatedStatus } : q))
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
          important: question.important,
          color: question.color,
        })
      );
    }
  };

  const toggleImportant = (id, currentStatus) => {
    const updatedStatus = !currentStatus;
    setQuestions((prev) =>
      Array.isArray(prev)
        ? prev.map((q) => (q._id === id ? { ...q, important: updatedStatus } : q))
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
          important: updatedStatus,
          color: question.color,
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

  const answeredCount = Array.isArray(questions)
    ? questions.filter((q) => q.answered).length
    : 0;

  const handleLogout = () => {
    if (socketRef.current?.connected) {
      socketRef.current.disconnect();
    }
    dispatch(logout());
  };

  return (
    <div className="min-h-screen bg-blue-100 p-6 font-sans">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-blue-800 mb-6">
          Welcome {name || "Student"}! Class: {classId || "N/A"}
        </h2>

        <div className="flex justify-center mb-6">
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Leave Class
          </button>
        </div>

        <div className="flex mb-6">
          <input
            type="text"
            placeholder="Enter your question..."
            value={newQuestionText}
            onChange={(e) => setNewQuestionText(e.target.value)}
            className="flex-1 px-4 py-2 border rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addQuestion}
            className="px-4 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition"
          >
            Add
          </button>
        </div>

        <div className="flex gap-3 mb-6 flex-wrap justify-center">
          {["all", "important", "answered", "unanswered"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filter === f
                  ? "bg-blue-600 text-white border border-blue-600"
                  : "bg-white text-blue-700 border border-blue-400 hover:bg-blue-200"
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
                onDelete={() => {}}
                isInstructor={false}
              />
            ))
          ) : (
            <p className="text-center text-gray-600 col-span-full">
              No questions to display.
            </p>
          )}
        </div>

        <div className="mt-6 text-center font-semibold text-blue-700">
          Answered: {answeredCount} / {Array.isArray(questions) ? questions.length : 0}
        </div>
      </div>
    </div>
  );
}



