import { ClassModel } from "../models/Class.js";
import { Instructor } from "../models/Instructor.js";
import { v4 as uuidv4 } from 'uuid';

export async function createClass(req, res) {
    try {
        const { className, instructorId } = req.body;

        if (!className || !instructorId) {
            return res.status(400).json({ error: "Class Name is required" });
        }

        const existingInstructor = await Instructor.findById(instructorId);
        if (!existingInstructor) {
            return res.status(404).json({ error: "Intructor not found" });
        }



        let accessCode = uuidv4().slice(0, 6);

        const newClass = new ClassModel({
            className,
            instructorId,
            accessCode
        });

        await newClass.save();

        res.status(201).json({accessCode});
    } catch (error) {
        console.error("Error creating question:", error);
        res.status(500).json({ error: "Failed to create question" });
    }
}
