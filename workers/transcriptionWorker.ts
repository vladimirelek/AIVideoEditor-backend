import dotenv from "dotenv";
import mongoose from "mongoose";
import { Worker } from "bullmq";
import { transcribeVideo } from "../utils/deepgramTranscribe";
import Video from "../models/Video";
import { connection } from "../queues/transcriptionQueue";

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL!);
    console.log("✅ MongoDB connected in worker");
  } catch (error) {
    console.error("❌ MongoDB connection failed in worker:", error);
    process.exit(1);
  }
};

// Initialize database connection
connectDB();

export const transcriptionWorker = new Worker(
  "transcription",
  async (job) => {
    const { videoId, videoUrl } = job.data;

    console.log(`🎬 Starting transcription for video ${videoId}`);

    try {
      const transcriptionResult = await transcribeVideo(videoUrl);

      await Video.findByIdAndUpdate(videoId, {
        transcript: transcriptionResult.transcript,
        transcriptData: {
          words: transcriptionResult.words,
          utterances: transcriptionResult.utterances,
        },
      });

      console.log(`✅ Transcription completed for video ${videoId}`);
      return { success: true, videoId };
    } catch (error) {
      console.error(`❌ Transcription failed for video ${videoId}:`, error);
      throw error;
    }
  },
  {
    connection,
    concurrency: 2, // Process up to 2 transcriptions concurrently
  }
);

// Worker event handlers
transcriptionWorker.on("completed", (job) => {
  console.log(`✅ Transcription job ${job.id} completed`);
});

transcriptionWorker.on("failed", (job, err) => {
  console.error(`❌ Transcription job ${job?.id} failed:`, err.message);
});

transcriptionWorker.on("error", (err) => {
  console.error("❌ Transcription worker error:", err);
});

export default transcriptionWorker;
