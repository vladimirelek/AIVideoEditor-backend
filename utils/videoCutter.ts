import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";

const execAsync = promisify(exec);

const getVideoDuration = async (videoPath: string): Promise<number> => {
  try {
    const { stdout } = await execAsync(
      `ffprobe -v quiet -show_entries format=duration -of csv=p=0 "${videoPath}"`
    );
    return parseFloat(stdout.trim());
  } catch (error) {
    console.error("Failed to get video duration:", error);
    throw error;
  }
};

const buildRemovalSegments = (
  utterances: any[]
): Array<{ start: number; end: number }> => {
  const segments: Array<{ start: number; end: number }> = [];
  let currentSegmentStart: number | null = null;
  let currentSegmentEnd: number | null = null;

  for (const utterance of utterances) {
    // If entire utterance is deleted, extend current segment or start new one
    if (utterance.deleted === true) {
      if (currentSegmentStart === null) {
        currentSegmentStart = utterance.start;
        currentSegmentEnd = utterance.end;
      } else {
        currentSegmentEnd = utterance.end;
      }
      continue;
    }

    // Process individual deleted words in non-deleted utterance
    const words = Array.isArray(utterance?.words) ? utterance.words : [];

    for (const word of words) {
      if (word?.deleted === true) {
        if (currentSegmentStart === null) {
          // Start new segment
          currentSegmentStart = word.start;
          currentSegmentEnd = word.end;
        } else {
          // Extend current segment (merge across utterances)
          currentSegmentEnd = word.end;
        }
      } else {
        // Word is not deleted - finalize current segment if exists
        if (currentSegmentStart !== null && currentSegmentEnd !== null) {
          segments.push({ start: currentSegmentStart, end: currentSegmentEnd });
          currentSegmentStart = null;
          currentSegmentEnd = null;
        }
      }
    }
  }

  // Finalize last segment if exists
  if (currentSegmentStart !== null && currentSegmentEnd !== null) {
    segments.push({ start: currentSegmentStart, end: currentSegmentEnd });
  }

  return segments;
};

export const removeDeletedSegments = async (
  inputVideoPath: string,
  utterances: any[],
  outputPath: string
): Promise<void> => {
  try {
    const removalSegments = buildRemovalSegments(utterances);

    if (removalSegments.length === 0) {
      // No segments to remove, just copy the original
      fs.copyFileSync(inputVideoPath, outputPath);
      return;
    }

    const filterParts: string[] = [];
    let currentTime = 0;

    for (const segment of removalSegments) {
      if (segment.start > currentTime) {
        filterParts.push(
          `[0:v]trim=start=${currentTime}:end=${segment.start},setpts=PTS-STARTPTS[v${filterParts.length}];[0:a]atrim=start=${currentTime}:end=${segment.start},asetpts=PTS-STARTPTS[a${filterParts.length}]`
        );
      }
      currentTime = segment.end;
    }

    // Add final segment if there's content after the last removal
    const videoDuration = await getVideoDuration(inputVideoPath);
    if (currentTime < videoDuration) {
      filterParts.push(
        `[0:v]trim=start=${currentTime}:end=${videoDuration},setpts=PTS-STARTPTS[v${filterParts.length}];[0:a]atrim=start=${currentTime}:end=${videoDuration},asetpts=PTS-STARTPTS[a${filterParts.length}]`
      );
    }

    if (filterParts.length === 0) {
      throw new Error("No content remaining after removal");
    }

    const videoConcat =
      filterParts.map((_, i) => `[v${i}]`).join("") +
      `concat=n=${filterParts.length}:v=1:a=0[outv]`;
    const audioConcat =
      filterParts.map((_, i) => `[a${i}]`).join("") +
      `concat=n=${filterParts.length}:v=0:a=1[outa]`;

    const ffmpegCommand = `ffmpeg -i "${inputVideoPath}" -filter_complex "${filterParts.join(
      ";"
    )};${videoConcat};${audioConcat}" -map "[outv]" -map "[outa]" "${outputPath}"`;

    await execAsync(ffmpegCommand);
  } catch (error) {
    console.error("Video removal failed:", error);
    throw error;
  }
};

export const downloadVideo = async (
  videoUrl: string,
  outputPath: string
): Promise<void> => {
  const ffmpegCommand = `ffmpeg -i "${videoUrl}" -c copy "${outputPath}"`;

  console.log(`📥 Downloading video: ${videoUrl}`);

  try {
    await execAsync(ffmpegCommand);
    console.log(`✅ Video downloaded: ${outputPath}`);
  } catch (error) {
    console.error("❌ Failed to download video:", error);
    throw error;
  }
};
