import { Request, Response } from "express";
import Video from "../../models/Video";
import { uploadToBackblaze } from "../../utils/backblazeUpload";
import { transcriptionQueue } from "../../queues/transcriptionQueue";
import { transcribeVideo } from "../../utils/deepgramTranscribe";
export const handleTransloaditURL = async (req: Request, res: Response) => {
  try {
    const transloaditData = JSON.parse(req.body.transloadit);
    const videoResult = transloaditData.results?.video?.[0];

    const video = await Video.findOneAndUpdate(
      { assemblyId: transloaditData.assembly_id },

      {
        assemblyId: transloaditData.assembly_id,
        originalName: transloaditData.uploads?.[0]?.name,
        videoUrl: videoResult?.ssl_url || videoResult?.url,
        fileSize: videoResult?.size,
        duration: videoResult?.meta?.duration,
        status:
          transloaditData.ok === "ASSEMBLY_COMPLETED" ? "completed" : "failed",
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      videoId: video._id,
    });

    if (videoResult?.ssl_url) {
      // Upload to Backblaze (still async)
      uploadVideoToBackblaze(
        video._id.toString(),
        videoResult.ssl_url,
        videoResult.name
      ).catch((err) => console.error("❌ Backblaze upload failed:", err));

      // Add transcription job to BullMQ queue (if Redis is running)
      // Otherwise, run transcription directly
      try {
        await transcriptionQueue.add(
          "transcribe-video",
          {
            videoId: video._id.toString(),
            videoUrl: videoResult.ssl_url,
          },
          {
            jobId: `transcribe-${video._id}`,
            priority: 1,
          }
        );
        console.log(`📝 Transcription job queued for video ${video._id}`);
      } catch (queueError) {
        console.log(
          "⚠️ Queue not available, running transcription directly..."
        );
        // Fallback: run transcription directly
        transcribeVideoWithDeepgram(
          video._id.toString(),
          videoResult.ssl_url
        ).catch((err) => console.error("❌ Direct transcription failed:", err));
      }
    }
  } catch (error) {
    console.error("❌ Webhook error:", error);
    return res.status(500).json({ error: "Webhook failed" });
  }
};

async function uploadVideoToBackblaze(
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

// Fallback function for direct transcription (when queue is not available)
async function transcribeVideoWithDeepgram(videoId: string, videoUrl: string) {
  try {
    console.log(`🎬 Starting direct transcription for video ${videoId}`);

    const transcriptionResult = await transcribeVideo(videoUrl);

    await Video.findByIdAndUpdate(videoId, {
      transcript: transcriptionResult.transcript,
      transcriptData: {
        words: transcriptionResult.words,
        utterances: transcriptionResult.utterances,
      },
    });

    console.log(`✅ Direct transcription completed for video ${videoId}`);
  } catch (error) {
    console.error(
      `❌ Direct transcription failed for video ${videoId}:`,
      error
    );
  }
}
