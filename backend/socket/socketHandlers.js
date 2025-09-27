import { createQuestionService } from "../services/questionService.js";

export function socketHandlers(io) {
  io.on("connection", (socket) => {
    console.log("New client connected:", socket.id);

    socket.on("joinClass", (data) => {
      socket.join(data.classCode);
      console.log(`${socket.id} joined class ${data.classCode}`);
    });

    socket.on("newQuestion", async (data) => {
      try {

        const question = await createQuestionService(data);
        io.to(data.classId).emit("questionCreated", question);
      } catch (err) {
        socket.emit("error", { message: err.message });
      }
    });

    socket.on("updateQuestionStatus", async(data) => {
      const question = await updateQuestionService(data);
      io.to(data.classId).emit("questionCreated", question);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
}
