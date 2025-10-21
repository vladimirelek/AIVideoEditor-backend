import { Request, Response } from "express";
import Video from "../../models/Video";
import { uploadToBackblaze } from "../../utils/backblazeUpload";

export const handleTransloaditURL = async (req: Request, res: Response) => {
  try {
    const transloaditData = JSON.parse(req.body.transloadit);

    console.log("📥 Transloadit webhook:", transloaditData.assembly_id);

    // Ekstraktuj Transloadit video URL
    const videoResult = transloaditData.results?.video?.[0];

    // Prvo sačuvaj sa Transloadit URL (brzo dostupno korisniku)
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

    // Odmah vrati response (ne čekaj Backblaze upload)
    res.status(200).json({
      success: true,
      videoId: video._id,
    });

    // Asinkrono upload-uj na Backblaze u pozadini
    if (videoResult?.ssl_url) {
      uploadVideoToBackblaze(
        video._id.toString(),
        videoResult.ssl_url,
        videoResult.name
      ).catch((err) =>
        console.error("❌ Background Backblaze upload failed:", err)
      );
    }
  } catch (error) {
    console.error("❌ Webhook error:", error);
    return res.status(500).json({ error: "Webhook failed" });
  }
};

// Background funkcija za upload na Backblaze
async function uploadVideoToBackblaze(
  videoId: string,
  videoUrl: string,
  videoName: string
) {
  try {
    console.log("🔄 Starting Backblaze upload for video:", videoId);

    // Upload video to Backblaze
    const backblazeVideoUrl = await uploadToBackblaze(videoUrl, videoName);

    // Ažuriraj MongoDB sa Backblaze URL
    await Video.findByIdAndUpdate(videoId, {
      videoUrl: backblazeVideoUrl,
    });

    console.log("✅ Video moved to Backblaze:", backblazeVideoUrl);
  } catch (error) {
    console.error("❌ Failed to upload to Backblaze:", error);
  }
}
