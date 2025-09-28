import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

app.use(cors());
app.use(express.json());

// ----------------------------
// Sample teacher accounts (hardcoded)
// ----------------------------
const teachers = [
  { username: "teacher1", password: "pass123", classId: "class101" },
  { username: "teacher2", password: "pass456", classId: "class202" },
];

// ----------------------------
// Sample classes with initial questions
// ----------------------------
const classes = {
  class101: [
    { _id: uuidv4(), text: "What is Node.js?", color: "blue", answered: false, important: false },
    { _id: uuidv4(), text: "Explain event loop.", color: "green", answered: false, important: false },
  ],
  class202: [
    { _id: uuidv4(), text: "What is React state?", color: "red", answered: false, important: false },
  ],
};

// ----------------------------
// HTTP endpoint for testing
// ----------------------------
app.get("/questions/:classId", (req, res) => {
  const { classId } = req.params;
  res.json(classes[classId] || []);
});

// ----------------------------
// Socket.IO events
// ----------------------------
io.on("connection", (socket) => {
  console.log("✅ New client connected:", socket.id);

  // ----------------------------
  // Teacher login
  // ----------------------------
  // ----------------------------
  // Join class to get live questions
  // ----------------------------
 socket.on("joinClass", (cdata) => {
  const { name ,classCode } = cdata;

  if (!classCode || !classes[classCode]) {
    // classCode missing or invalid
    socket.emit("joinClassResponse", {
      success: false,
      message: "Invalid or missing class code",
    });
    return;
  }

  // Join the room
  socket.join(classCode);
  console.log(`${socket.id} joined class ${classCode}`);

  // Send initial questions for this class
  // const initialQuestions = classes[classCode] || [];
  // socket.emit("initialQuestions", initialQuestions);

  // Emit success response
  socket.emit("joinClassResponse", {
    success: true,
    classCode:cdata.classCode,
    message: `Joined class ${classCode} successfully`,
  });
});
  // ----------------------------
  // Create new question
  // ----------------------------
  socket.on("newQuestion", async (data) => {
    try {
      data = JSON.parse(data);
      const question = { _id: uuidv4(), ...data, answered: false, important: false };
      if (!classes[data.classId]) classes[data.classId] = [];
      classes[data.classId].push(question);
      io.to(data.classId).emit("questionCreated", question);
    } catch (err) {
      socket.emit("error", { message: err.message });
    }
  });

  // ----------------------------
  // Mark answered
  // ----------------------------
  socket.on("markAnswered", ({ classId, questionId, answered }) => {
    if (classes[classId]) {
      classes[classId] = classes[classId].map((q) =>
        q._id === questionId ? { ...q, answered } : q
      );
      io.to(classId).emit("updateQuestion", { _id: questionId, answered });
    }
  });

  // ----------------------------
  // Mark important
  // ----------------------------
  socket.on("markImportant", ({ classId, questionId, important }) => {
    if (classes[classId]) {
      classes[classId] = classes[classId].map((q) =>
        q._id === questionId ? { ...q, important } : q
      );
      io.to(classId).emit("updateQuestion", { _id: questionId, important });
    }
  });

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});

// ----------------------------
// Start server
// ----------------------------
const PORT = 5000;
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
