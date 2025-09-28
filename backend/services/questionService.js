import { Question } from "../models/Questions.js";
import { ClassModel } from "../models/Class.js";

export async function createQuestionService({ text, author, accessCode }) {
    if (!text || !author || !accessCode) throw new Error("Missing fields");

    const existingClass = await ClassModel.findOne({ accessCode });
    if (!existingClass) throw new Error("Class not found");

    const question = new Question({ text, author, classId:accessCode, status: "unanswered" });
    await question.save();
    return question;
}
export async function updateQuestionService({ questionId, status, text }) {
    if (!questionId || !status) throw new Error("Missing fields");

    const updateFields = { status };

    if (text !== undefined) {
        updateFields.text = text;
    }

    const updatedQuestion = await Question.findByIdAndUpdate(
        questionId,
        updateFields,
        { new: true }
    );

    if (!updatedQuestion ) {
        throw new Error("Question not found");
    }

    return updatedQuestion;
}
export async function deleteQuestionService({ questionId }) {
    if (!questionId) throw new Error("Question ID is required");

    const question = await Question.findByIdAndDelete(questionId);

    if (!question) {
        throw new Error("Question not found");
    }

    return { message: "Question deleted successfully", questionId };
}
export async function getQuestionsByClassService({ classId }) {
  if (!classId) throw new Error("Class ID is required");

  const questions = await Question.find({ classId }).sort({ createdAt: 1 }); 

//   if (!questions || questions.length === 0) {
//     throw new Error("No questions found for this class");
//   }

  return { classId, questions };
}
