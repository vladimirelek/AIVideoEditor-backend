import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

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

export const generateSignedUrl = async (
  fileKey: string,
  expiresIn: number = 3600
): Promise<string> => {
  try {
    const s3Client = getS3Client();
    const bucketName = process.env.BUCKET_NAME || "";

    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: fileKey,
    });

    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn });
    return signedUrl;
  } catch (error) {
    console.error("❌ Error generating signed URL:", error);
    throw error;
  }
};

// Extract the key from a Backblaze URL
// URL format: https://f001.backblazeb2.com/file/BucketName/path/to/file.mp4
export const extractKeyFromUrl = (url: string): string => {
  const match = url.match(/\/file\/[^\/]+\/(.+)$/);
  return match ? match[1] : "";
};
