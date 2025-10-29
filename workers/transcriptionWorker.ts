import dotenv from "dotenv";
import mongoose from "mongoose";
import { Worker } from "bullmq";
import { connection } from "../queues/transcriptionQueue";
import {
  transcribe,
  cleanTranscriptWithGemini,
  applyDeletionLCS,
  cutAndUploadToBackblaze,
  updateVideoRecord,
} from "./transcriptionHelpers";
dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL!);
    console.log("✅ MongoDB connected in worker");
  } catch (error) {
    console.error("❌ MongoDB connection failed in worker:", error);
    process.exit(1);
  }
};

connectDB();

export const transcriptionWorker = new Worker(
  "transcription",
  async (job) => {
    const { videoId, videoUrl } = job.data;

    try {
      const { transcript, words, utterances } = await transcribe(videoUrl);

      const cleanedWords = await cleanTranscriptWithGemini(transcript);

      const updatedUtterances =
        utterances && cleanedWords.length
          ? applyDeletionLCS(utterances, cleanedWords)
          : utterances || [];

      const cutVideoUrl = await cutAndUploadToBackblaze(
        videoId,
        videoUrl,
        updatedUtterances
      );

      await updateVideoRecord(videoId, {
        transcript,
        transcriptData: {
          words,
          utterances: updatedUtterances,
        },
        ...(cutVideoUrl ? { cutVideoUrl } : {}),
      });

      return { success: true, videoId, cutVideoUrl: cutVideoUrl ?? null };
    } catch (error) {
      console.error("Transcription failed:", error);
      throw error;
    }
  },
  {
    connection,
    concurrency: 2,
  }
);

transcriptionWorker.on("failed", (job, err) => {
  console.error("Transcription job failed:", err.message);
});

transcriptionWorker.on("error", (err) => {
  console.error("Transcription worker error:", err);
});

export default transcriptionWorker;
