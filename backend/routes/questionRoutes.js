import express from "express";
import { getQuestionsByClass } from "../controllers/questionControllers.js";



const router = express.Router();



router.post("/;id",getQuestionsByClass);


export default router;