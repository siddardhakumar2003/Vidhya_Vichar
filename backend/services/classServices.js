import { ClassModel } from "../models/Class.js";

export const getClassByIdService = async (classId) => {
    const existingClass = await ClassModel.findOne({ accessCode: classId });
    return existingClass;
};
