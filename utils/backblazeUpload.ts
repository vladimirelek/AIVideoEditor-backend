import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import axios from "axios";
import fs from "fs";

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

export const uploadToBackblaze = async (
  fileUrl: string,
  fileName: string,
  folder: string = "onetake-videos"
): Promise<string> => {
  try {
    const response = await axios.get(fileUrl, {
      responseType: "arraybuffer",
    });

    const fileBuffer = Buffer.from(response.data);
    const contentType = response.headers["content-type"] || "video/mp4";

    const key = `${folder}/${Date.now()}_${fileName}`;

    const s3Client = getS3Client();
    await s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.BUCKET_NAME || "",
        Key: key,
        Body: fileBuffer,
        ContentType: contentType,
      })
    );

    const bucketName = process.env.BUCKET_NAME || "";
    const backblazeUrl = `https://f001.backblazeb2.com/file/${bucketName}/${key}`;

    return backblazeUrl;
  } catch (error) {
    console.error("❌ Backblaze upload error:", error);
    throw error;
  }
};

export const uploadLocalFileToBackblaze = async (
  localFilePath: string,
  fileName: string,
  folder: string = "onetake-videos"
): Promise<string> => {
  try {
    const fileBuffer = fs.readFileSync(localFilePath);
    const contentType = "video/mp4"; // Assuming MP4 for cut videos

    const key = `${folder}/${Date.now()}_${fileName}`;

    const s3Client = getS3Client();
    await s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.BUCKET_NAME || "",
        Key: key,
        Body: fileBuffer,
        ContentType: contentType,
      })
    );

    const bucketName = process.env.BUCKET_NAME || "";
    const backblazeUrl = `https://f001.backblazeb2.com/file/${bucketName}/${key}`;

    return backblazeUrl;
  } catch (error) {
    console.error("❌ Backblaze local file upload error:", error);
    throw error;
  }
};
