import { Question } from "../models/Questions.js";
import { ClassModel } from "../models/Class.js";

export async function createQuestion(req, res) {
  try {
    const { text, author, classId } = req.body;

    if (!text || !author || !classId) {
      return res.status(400).json({ error: "Text, author, and classId are required" });
    }

    // const existingClass = await ClassModel.findById(classId);
    // if (!existingClass) {
    //   return res.status(404).json({ error: "Class not found" });
    // }

    const question = new Question({
      text,
      author,
      classId,
      status: "unanswered", 
    });

    await question.save();

    res.status(201).json(question);
  } catch (error) {
    console.error("Error creating question:", error);
    res.status(500).json({ error: "Failed to create question" });
  }
}
