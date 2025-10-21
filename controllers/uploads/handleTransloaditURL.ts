import { Request, Response } from "express";
import Video from "../../models/Video";
import { uploadToBackblaze } from "../../utils/backblazeUpload";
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
      uploadVideoToBackblaze(
        video._id.toString(),
        videoResult.ssl_url,
        videoResult.name
      ).catch((err) => console.error("❌ Backblaze upload failed:", err));

      transcribeVideoWithDeepgram(
        video._id.toString(),
        videoResult.ssl_url
      ).catch((err) => console.error("❌ Deepgram transcription failed:", err));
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

async function transcribeVideoWithDeepgram(videoId: string, videoUrl: string) {
  try {
    const transcriptionResult = await transcribeVideo(videoUrl);

    await Video.findByIdAndUpdate(videoId, {
      transcript: transcriptionResult.transcript,
      transcriptData: {
        words: transcriptionResult.words,
        utterances: transcriptionResult.utterances,
      },
    });

    console.log("✅ Transcript saved to database");
  } catch (error) {
    console.error("❌ Transcription failed:", error);
  }
}
