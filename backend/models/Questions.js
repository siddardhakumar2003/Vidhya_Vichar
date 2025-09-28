import mongoose from "mongoose";
function getRandomRGB() {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  return `rgb(${r},${g},${b})`;
}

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
    answered: {
      type: Boolean,
      default: false, 
    },
    important: {
      type: Boolean,
      default: false, 
    },
    classId: {
      // type: mongoose.Schema.Types.ObjectId,
      type: String,
      ref: "Class",
      required: true,
    },
    color: {
      type: String,
      default: getRandomRGB,  
      trim: true,
    }
  },
  { timestamps: true }
);

export const Question = mongoose.model("Question", questionSchema);
