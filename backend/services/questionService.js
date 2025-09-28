import { Question } from "../models/Questions.js";
import { ClassModel } from "../models/Class.js";

export async function createQuestionService({ text, author, classId }) {
    if (!text || !author || !classId) throw new Error("Missing fields");

    const existingClass = await ClassModel.findOne({ accessCode: classId });
    if (!existingClass) throw new Error("Class not found");
    const duplicate = await Question.findOne({ text, classId });
    if (duplicate) throw new Error("Duplicate question");

    const question = new Question({ text, author, classId });
    await question.save();
    return question;
}
export async function updateQuestionService({ questionId, answered, text, important }) {
    if (!questionId) throw new Error("Missing fields");

    const updateFields = {};

    if (text !== undefined) {
        updateFields.text = text;
    }
    if (answered !== undefined) {
        updateFields.answered = answered;
    }
    if (important !== undefined) {
        updateFields.important = important;
    }

    const updatedQuestion = await Question.findByIdAndUpdate(
        questionId,
        updateFields,
        { new: true }
    );

    if (!updatedQuestion) {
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
