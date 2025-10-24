import Video from "../models/Video";
import { uploadToBackblaze } from "./backblazeUpload";

export async function uploadVideoToBackblaze(
  videoId: string,
  videoUrl: string,
  videoName: string
) {
  try {
    const backblazeVideoUrl = await uploadToBackblaze(videoUrl, videoName);

    await Video.findByIdAndUpdate(videoId, {
      videoUrl: backblazeVideoUrl,
    });

    console.log("✅ Video uploaded to Backblaze");
  } catch (error) {
    console.error("❌ Backblaze upload failed:", error);
  }
}
