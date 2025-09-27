import express from "express";
import { createInstructor, loginInstructor} from "../controllers/instructorControllers.js";



const router = express.Router();



router.post("/signup",createInstructor);
router.post("/login",loginInstructor);



export default router;