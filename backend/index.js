
import express from "express";
import dotenv from "dotenv";
import router from "./routes/questionRoutes.js";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import cors from "cors";

dotenv.config();



const app = express();
app.use(cors({
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
}));


app.use(express.json());
app.use(cookieParser());
app.use("/api/questions", router);

const PORT = process.env.PORT || 5001;



connectDB().then(() => {
    app.listen(PORT, () => {
        console.log("Server started on PORT:", PORT);
    });
});




export default app; 
