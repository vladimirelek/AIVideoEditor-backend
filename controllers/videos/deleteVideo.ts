import { Request, Response } from "express";
import Video from "../../models/Video";
import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { extractKeyFromUrl } from "../../utils/generateSignedUrl";

const getS3Client = () => {
  return new S3Client({
    region: process.env.BACKBLAZE_REGION || "eu-central-003",
    endpoint: process.env.BACKBLAZE_ENDPOINT || "",
    credentials: {
      accessKeyId: process.env.BACKBLAZE_APPKEYID || "",
      secretAccessKey: process.env.APPLICATION_KEY || "",
    },
  });
};

export const deleteVideo = async (req: Request, res: Response) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    // Delete from Backblaze if videoUrl exists
    if (video.videoUrl) {
      try {
        const fileKey = extractKeyFromUrl(video.videoUrl);
        const s3Client = getS3Client();

        await s3Client.send(
          new DeleteObjectCommand({
            Bucket: process.env.BUCKET_NAME || "",
            Key: fileKey,
          })
        );
      } catch (error) {
        console.error("Failed to delete from Backblaze:", error);
      }
    }

    // Delete from database
    await Video.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Video deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting video:", error);
    res.status(500).json({ message: "Failed to delete video" });
  }
};
