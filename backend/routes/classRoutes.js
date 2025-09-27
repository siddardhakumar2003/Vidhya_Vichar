import express from "express";
import { createClass, getClassesByInstructor, getQuestionsByAccessCode } from "../controllers/classControllers.js";
import { authenticate } from "../middlewares/authMiddleware.js";



const router = express.Router();



router.post("/" ,createClass);
router.get("/:instructorId" ,getClassesByInstructor);
router.get("/:accessCode/allQuestion" ,getQuestionsByAccessCode);

export default router;