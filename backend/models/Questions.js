import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String, 
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["unanswered", "answered", "important"],
      default: "unanswered",
    },
    classId: {
      // type: mongoose.Schema.Types.ObjectId,
      type:String,
      ref: "Class", 
      required: true,
    },
  },
  { timestamps: true } 
);

export const Question = mongoose.model("Question", questionSchema);
