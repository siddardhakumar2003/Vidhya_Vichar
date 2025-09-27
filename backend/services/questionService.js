import { Question } from "../models/Questions.js";
import { ClassModel } from "../models/Class.js";

export async function createQuestionService({ text, author, classId }) {
  if (!text || !author || !classId) throw new Error("Missing fields");

//   const existingClass = await ClassModel.findById(classId);
//   if (!existingClass) throw new Error("Class not found");

  const question = new Question({ text, author, classId, status: "unanswered" });
  await question.save();
  return question;
}
export async function updateQuestionService({ text, author, classId }) {
  if (!text || !author || !classId) throw new Error("Missing fields");

//   const existingClass = await ClassModel.findById(classId);
//   if (!existingClass) throw new Error("Class not found");

  const question = new Question({ text, author, classId, status: "unanswered" });
  await question.save();
  return question;
}
