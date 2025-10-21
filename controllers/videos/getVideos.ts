import { Request, Response } from "express";
import Video from "../../models/Video";
import {
  generateSignedUrl,
  extractKeyFromUrl,
} from "../../utils/generateSignedUrl";
export const getAllVideos = async (req: Request, res: Response) => {
  try {
    const videos = await Video.find();
    if (!videos) {
      throw new Error("No videos found");
    }
    const videoList = videos.map((video) => {
      return {
        id: video._id,
        name: video.originalName,
        duration: video.duration,
      };
    });
    res.status(200).json({
      videos: videoList,
      message: "Videos fetched successfully",
      success: true,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to get videos" });
  }
};
export const getVideoById = async (req: Request, res: Response) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    let signedUrl = null;

    // Generate signed URL if video has a Backblaze URL and is completed
    if (video.videoUrl && video.status === "completed") {
      try {
        const fileKey = extractKeyFromUrl(video.videoUrl);
        signedUrl = await generateSignedUrl(fileKey, 7200); // 2 hours expiry
      } catch (error) {
        console.error(
          `Failed to generate signed URL for video ${video._id}:`,
          error
        );
      }
    }

    res.status(200).json({
      success: true,
      video: {
        id: video._id,
        name: video.originalName,
        duration: video.duration,
        videoUrl: signedUrl || video.videoUrl,
        status: video.status,
        fileSize: video.fileSize,
        createdAt: video.createdAt,
        updatedAt: video.updatedAt,
      },
    });
  } catch (error) {
    console.error("Error fetching video:", error);
    res.status(500).json({ message: "Failed to get video" });
  }
};
