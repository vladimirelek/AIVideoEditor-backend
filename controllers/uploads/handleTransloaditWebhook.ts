import { Request, Response } from "express";
import Video from "../../models/Video";
import { uploadVideoToBackblaze } from "../../utils/uploadVideoToBackblaze";
import { transcriptionQueue } from "../../queues/transcriptionQueue";

export const handleTransloaditWebhook = async (req: Request, res: Response) => {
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
      uploadVideoToBackblaze(
        video._id.toString(),
        videoResult.ssl_url,
        videoResult.name
      ).catch((err) => console.error("❌ Backblaze upload failed:", err));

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
    }
  } catch (error) {
    console.error("❌ Webhook error:", error);
    return res.status(500).json({ error: "Webhook failed" });
  }
};
