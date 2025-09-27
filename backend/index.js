

import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";

import { connectDB } from "./config/db.js";
import questionRoutes from "./routes/questionRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import instructorRoutes from "./routes/instructorRoutes.js";
import { socketHandlers } from "./socket/socketHandlers.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", 
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/questions", questionRoutes);
app.use("/api/class", classRoutes);
app.use("/api/instructor", instructorRoutes);

socketHandlers(io);

const PORT = process.env.PORT || 5001;
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});


