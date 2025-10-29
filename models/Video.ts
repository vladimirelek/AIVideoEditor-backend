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
    transcript: {
      type: String,
      default: null,
    },
    transcriptData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    theme: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VideoTheme",
      default: null,
    },
    cutVideoUrl: { type: String, default: null },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Video", videoSchema);
