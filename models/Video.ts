import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    assemblyId: {
      type: String,
      required: true,
      unique: true,
    },
    originalName: String,
    videoUrl: String,
    fileSize: Number,
    duration: Number,
    status: {
      type: String,
      enum: ["processing", "completed", "failed"],
      default: "processing",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Video", videoSchema);
