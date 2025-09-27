import express from "express";
import { createClass } from "../controllers/classControllers.js";
import { authenticate } from "../middlewares/authMiddleware.js";



const router = express.Router();



router.post("/",authenticate ,createClass);

export default router;