import {
  createQuestionService,
  getQuestionsByClassService,
  updateQuestionService,
  deleteQuestionService,
} from "../services/questionService.js";

export function socketHandlers(io) {
  io.on("connection", (socket) => {
    console.log("New client connected:", socket.id);

    // Join a class
    socket.on("joinClass", async (data) => {
      try {
        // Ensure classId is provided
        if (!data.classId) throw new Error("classId is required");

        socket.join(data.classId); // Join room

        // Fetch all questions only for this socket
        const allQuestionsOfthisClass = await getQuestionsByClassService(data);
        socket.emit("allQuestionOfthisClass", allQuestionsOfthisClass);
      } catch (err) {
        socket.emit("socketError", { message: err.message });
      }
    });

    // Create a new question
    socket.on("newQuestion", async (data) => {
      try {
        const question = await createQuestionService(data);

        // Broadcast to everyone in the class
        io.to(data.classId).emit("questionCreated", question);
      } catch (err) {
        socket.emit("socketError", { message: err.message });
      }
    });

    // Update question status (answered / important)
    socket.on("updateQuestionStatus", async (data) => {
      try {
        const question = await updateQuestionService(data);

        // Broadcast update to everyone in the class
        io.to(data.classId).emit("questionUpdated", question);
      } catch (err) {
        socket.emit("socketError", { message: err.message });
      }
    });

    // Delete a question
    socket.on("deleteQuestion", async (data) => {
      try {
        const question = await deleteQuestionService(data);

        // Broadcast deletion to everyone in the class
        io.to(data.classId).emit("questionDeleted", question);
      } catch (err) {
        socket.emit("socketError", { message: err.message });
      }
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
}
