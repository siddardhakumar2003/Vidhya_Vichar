import {
  createQuestionService,
  getQuestionsByClassService,
  updateQuestionService,
  deleteQuestionService,
} from "../services/questionService.js";
import { getClassByIdService } from "../services/classServices.js"

export function socketHandlers(io) {
  io.on("connection", (socket) => {
    console.log("New client connected:", socket.id);

    socket.on("joinClass", async (data) => {
      try {
        if (typeof data === "string")
          data = JSON.parse(data);
        if (!data.classId) throw new Error("classId is required");

        const classExists = await getClassByIdService(data.classId);
        if (!classExists) {
          throw new Error("Class does not exist");
        }
        socket.join(data.classId);
        const allQuestionsOfthisClass = await getQuestionsByClassService(data);
        socket.emit("allQuestionOfthisClass", allQuestionsOfthisClass);
      } catch (err) {
        socket.emit("socketError", { message: err.message });
      }
    });

    socket.on("newQuestion", async (data) => {
      try {
        if (typeof data === "string")
          data = JSON.parse(data);

        const question = await createQuestionService(data);

        io.to(data.classId).emit("questionCreated", question);
      } catch (err) {
        socket.emit("socketError", { message: err.message });
      }
    });

    socket.on("updateQuestionStatus", async (data) => {
      try {
        if (typeof data === "string")
          data = JSON.parse(data);
        const question = await updateQuestionService(data);

        io.to(data.classId).emit("questionUpdated", question);
      } catch (err) {
        socket.emit("socketError", { message: err.message });
      }
    });

    socket.on("deleteQuestion", async (data) => {
      try {
        if (typeof data === "string")
          data = JSON.parse(data);
        const question = await deleteQuestionService(data);

        io.to(data.classId).emit("questionDeleted", question);
      } catch (err) {
        socket.emit("socketError", { message: err.message });
      }
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
}
