import { Question } from "../models/Questions.js";
import { ClassModel } from "../models/Class.js";

export async function getQuestionsByClass(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: "Class ID is required" });
    }

    const questions = await Question.find({ id }).sort({ createdAt: 1 }); 

    res.status(200).json({ id, questions });
  } catch (error) {
    console.error("Error fetching questions:", error);
    res.status(500).json({ error: "Failed to fetch questions" });
  }
}
