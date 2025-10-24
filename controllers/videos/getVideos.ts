import { Request, Response } from "express";
import Video from "../../models/Video";
import VideoTheme from "../../models/VideoTheme";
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
    const video = await Video.findById(req.params.id).populate("theme");
    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    let signedUrl = null;

    if (video.videoUrl && video.status === "completed") {
      try {
        const fileKey = extractKeyFromUrl(video.videoUrl);
        signedUrl = await generateSignedUrl(fileKey, 7200);
      } catch (error) {
        console.error(
          `Failed to generate signed URL for video ${video._id}:`,
          error
        );
      }
    }

    const transcriptData = video.transcriptData?.utterances;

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
        transcript: video.transcript,
        transcriptData: transcriptData,
        theme: video.theme,
      },
    });
  } catch (error) {
    console.error("Error fetching video:", error);
    res.status(500).json({ message: "Failed to get video" });
  }
};

// Theme functions
export const getAllThemes = async (req: Request, res: Response) => {
  try {
    const themes = await VideoTheme.find();
    res.status(200).json({ themes });
  } catch (error) {
    res.status(500).json({ message: "Failed to get themes" });
  }
};

export const seedThemes = async (req: Request, res: Response) => {
  try {
    await VideoTheme.deleteMany({});

    const defaultThemes = [
      {
        name: "Neon Blue",
        subtitleColor: "#00f5ff",
        subtitleBackground: "rgba(0, 245, 255, 0.15)",
        subtitleBorder: "1px solid rgba(0, 245, 255, 0.4)",
        subtitleShadow: "0 0 20px rgba(0, 245, 255, 0.5)",
        frame:
          "0 0 0 2px rgba(0, 245, 255, 0.3), 0 0 0 4px rgba(0, 245, 255, 0.1)",
        isDefault: true,
      },
      {
        name: "Electric Purple",
        subtitleColor: "#b347d9",
        subtitleBackground: "rgba(179, 71, 217, 0.15)",
        subtitleBorder: "1px solid rgba(179, 71, 217, 0.4)",
        subtitleShadow: "0 0 20px rgba(179, 71, 217, 0.5)",
        frame:
          "0 0 0 3px rgba(179, 71, 217, 0.4), inset 0 0 0 1px rgba(179, 71, 217, 0.2)",
        isDefault: false,
      },
      {
        name: "Cyber Green",
        subtitleColor: "#39ff14",
        subtitleBackground: "rgba(57, 255, 20, 0.15)",
        subtitleBorder: "1px solid rgba(57, 255, 20, 0.4)",
        subtitleShadow: "0 0 20px rgba(57, 255, 20, 0.5)",
        frame:
          "0 0 0 2px rgba(57, 255, 20, 0.5), 0 0 0 5px rgba(57, 255, 20, 0.1)",
        isDefault: false,
      },
      {
        name: "Neon Pink",
        subtitleColor: "#ff10f0",
        subtitleBackground: "rgba(255, 16, 240, 0.15)",
        subtitleBorder: "1px solid rgba(255, 16, 240, 0.4)",
        subtitleShadow: "0 0 20px rgba(255, 16, 240, 0.5)",
        frame:
          "0 0 0 2px rgba(255, 16, 240, 0.6), inset 0 0 0 1px rgba(255, 16, 240, 0.3)",
        isDefault: false,
      },
      {
        name: "Solar Orange",
        subtitleColor: "#ff6b35",
        subtitleBackground: "rgba(255, 107, 53, 0.15)",
        subtitleBorder: "1px solid rgba(255, 107, 53, 0.4)",
        subtitleShadow: "0 0 20px rgba(255, 107, 53, 0.5)",
        frame:
          "0 0 0 3px rgba(255, 107, 53, 0.4), 0 0 0 6px rgba(255, 107, 53, 0.15)",
        isDefault: false,
      },
      {
        name: "Crystal White",
        subtitleColor: "#ffffff",
        subtitleBackground: "rgba(255, 255, 255, 0.1)",
        subtitleBorder: "1px solid rgba(255, 255, 255, 0.3)",
        subtitleShadow: "0 0 15px rgba(255, 255, 255, 0.4)",
        frame:
          "0 0 0 2px rgba(255, 255, 255, 0.4), inset 0 0 0 1px rgba(255, 255, 255, 0.2)",
        isDefault: false,
      },
      {
        name: "Matrix Green",
        subtitleColor: "#00ff00",
        subtitleBackground: "rgba(0, 255, 0, 0.1)",
        subtitleBorder: "1px solid rgba(0, 255, 0, 0.3)",
        subtitleShadow: "0 0 15px rgba(0, 255, 0, 0.4)",
        frame: "0 0 0 2px rgba(0, 255, 0, 0.5), 0 0 0 4px rgba(0, 255, 0, 0.2)",
        isDefault: false,
      },
      {
        name: "Holographic",
        subtitleColor: "#ff0080",
        subtitleBackground:
          "linear-gradient(45deg, rgba(255, 0, 128, 0.2), rgba(0, 255, 255, 0.2))",
        subtitleBorder: "1px solid rgba(255, 0, 128, 0.5)",
        subtitleShadow: "0 0 25px rgba(255, 0, 128, 0.6)",
        frame:
          "0 0 0 2px rgba(255, 0, 128, 0.6), 0 0 0 4px rgba(0, 255, 255, 0.3), inset 0 0 0 1px rgba(255, 0, 128, 0.4)",
        isDefault: false,
      },
    ];

    const createdThemes = await VideoTheme.insertMany(defaultThemes);

    res.status(201).json({
      success: true,
      themes: createdThemes,
      message: "Themes seeded successfully",
    });
  } catch (error) {
    console.error("Error seeding themes:", error);
    res.status(500).json({ message: "Failed to seed themes" });
  }
};
