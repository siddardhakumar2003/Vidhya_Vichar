import { createQuestionService, getQuestionsByClassService, updateQuestionService, deleteQuestionService } from "../services/questionService.js";

export function socketHandlers(io) {
  io.on("connection", (socket) => {
    console.log("New client connected:", socket.id);

    socket.on("joinClass", async (data) => {
      try {
        // data = JSON.parse(data);
        socket.join(data.classId);
        const allQuestionsOfthisClass = await getQuestionsByClassService(data);
        io.to(data.classId).emit("allQuestionOfthisClass", allQuestionsOfthisClass);
      }catch(err) {
        socket.emit("socketError", { message: err.message });
      }
    });

    socket.on("newQuestion", async (data) => {
      try {
        // data = JSON.parse(data);
        const question = await createQuestionService(data);
        io.to(data.classId).emit("questionCreated", question);
      } catch (err) {
        socket.emit("socketError", { message: err.message });
      }
    });

    socket.on("updateQuestionStatus", async (data) => {
      try{
        // data = JSON.parse(data);
      const question = await updateQuestionService(data);
      io.to(data.classId).emit("questionUpdated", question);
      }catch(err){
        socket.emit("socketError", { message: err.message });
      }
    });
    socket.on("deleteQuestion", async (data) => {
      try{
        // data = JSON.parse(data);
      const question = await deleteQuestionService(data);
      io.to(data.classId).emit("questionDeleted", question);
      }catch(err){
        socket.emit("socketError", { message: err.message });
      }
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
}
