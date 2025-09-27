
// import express from "express";
// import dotenv from "dotenv";
// import router from "./routes/questionRoutes.js";
// import cookieParser from "cookie-parser";
// import { connectDB } from "./config/db.js";
// import cors from "cors";

// dotenv.config();



// const app = express();
// app.use(cors({
//     origin: true,
//     methods: ["GET", "POST", "PUT", "DELETE"],
//     credentials: true,
// }));


// app.use(express.json());
// app.use(cookieParser());
// app.use("/api/questions", router);

// const PORT = process.env.PORT || 5001;



// connectDB().then(() => {
//     app.listen(PORT, () => {
//         console.log("Server started on PORT:", PORT);
//     });
// });




// export default app; 

import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";

import router from "./routes/questionRoutes.js";
import { connectDB } from "./config/db.js";
import { createQuestionService } from "./services/questionService.js"; 

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173", 
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());


app.use("/api/questions", router);


const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: true,
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

   socket.on("joinClass", (payload) => {
    console.log("joinClass received:", payload); // payload is already an object
    const validCodes = ["12345", "abcde"];
    if (validCodes.includes(payload.classCode)) {
      socket.join(payload.classCode);
      socket.emit("joinClassResponse", { success: true, name: payload.name, accessCode: payload.classCode });
    } else {
      socket.emit("joinClassResponse", { success: false, message: "Invalid access code" });
    }
});
  socket.on("newQuestion", async (data) => {
    try {
        data = JSON.parse(data);
      const question = await createQuestionService(data); 
      io.to(data.classId).emit("questionCreated", question); 
    } catch (err) {
      socket.emit("error", { message: err.message });
    }
  });

  socket.on("markAnswered", ({ classId, questionId }) => {
    io.to(classId).emit("questionAnswered", { questionId });
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});


const PORT = process.env.PORT || 5001;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server started on PORT: ${PORT}`);
  });
});

