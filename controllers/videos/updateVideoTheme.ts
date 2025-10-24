import { Request, Response } from "express";
import Video from "../../models/Video";
import VideoTheme from "../../models/VideoTheme";

export const updateVideoTheme = async (req: Request, res: Response) => {
  try {
    const { videoId, themeId } = req.body;

    if (!videoId || !themeId) {
      return res.status(400).json({
        success: false,
        message: "Video ID and Theme ID are required",
      });
    }

    const theme = await VideoTheme.findById(themeId);
    if (!theme) {
      return res.status(404).json({
        success: false,
        message: "Theme not found",
      });
    }

    const video = await Video.findByIdAndUpdate(
      videoId,
      { theme: themeId },
      { new: true }
    ).populate("theme");

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    res.status(200).json({
      success: true,
      video,
      message: "Video theme updated successfully",
    });
  } catch (error) {
    console.error("Error updating video theme:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update video theme",
    });
  }
};
