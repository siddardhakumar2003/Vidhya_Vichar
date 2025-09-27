import { ClassModel } from "../models/Class.js";
import { Instructor } from "../models/Instructor.js";
import { Question } from "../models/Questions.js";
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
export async function getClassesByInstructor(req, res) {
  try {
    const { instructorId } = req.params;

    if (!instructorId) {
      return res.status(400).json({ error: "Instructor ID is required" });
    }

    const classes = await ClassModel.find({ instructorId }).sort({ createdAt: -1 });

    if (!classes || classes.length === 0) {
      return res.status(404).json({ error: "No classes found for this instructor" });
    }

    res.status(200).json({ instructorId, classes });
  } catch (error) {
    console.error("Error fetching classes:", error);
    res.status(500).json({ error: "Failed to fetch classes" });
  }
}
export async function getQuestionsByAccessCode(req, res) {
  try {
    const { accessCode } = req.params;

    if (!accessCode) {
      return res.status(400).json({ error: "Access code is required" });
    }

    const questions = await Question.find({ classId: accessCode }).sort({ createdAt: 1 });

    if (!questions || questions.length === 0) {
      return res.status(404).json({ error: "No questions found for this access code" });
    }

    res.status(200).json({ accessCode, questions });
  } catch (error) {
    console.error("Error fetching questions:", error);
    res.status(500).json({ error: "Failed to fetch questions" });
  }
}
