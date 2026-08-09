import { transcribeVideo } from "../utils/deepgramTranscribe";
import {
  sendPromptToGemini,
  getTranscriptCleaningPrompt,
  buildTranscriptCleaningRequest,
  cleanTranscriptToWords,
} from "../utils/geminiService";
import { markDeletedWordsUsingLCS } from "../utils/wordMatching";
import { removeDeletedSegments, downloadVideo } from "../utils/videoCutter";
import { uploadLocalFileToBackblaze } from "../utils/backblazeUpload";
import Video from "../models/Video";
import fs from "fs";

export async function transcribe(videoUrl: string) {
  return await transcribeVideo(videoUrl);
}

export async function cleanTranscriptWithGemini(
  rawTranscript: string
): Promise<string[]> {
  try {
    const systemPrompt = getTranscriptCleaningPrompt();
    const prompt = buildTranscriptCleaningRequest(rawTranscript);
    const res = await sendPromptToGemini(prompt, systemPrompt);
    const cleanedWords = cleanTranscriptToWords(res.content);
    console.log("Gemini processing completed successfully");
    return cleanedWords;
  } catch (e) {
    console.error("Gemini processing failed:", e);
    return [];
  }
}

export function applyDeletionLCS(utterances: any[], cleanedWords: string[]) {
  return markDeletedWordsUsingLCS(utterances, cleanedWords);
}

export async function cutAndUploadToBackblaze(
  videoId: string,
  videoUrl: string,
  updatedUtterances: any[]
): Promise<string | null> {
  if (!updatedUtterances.length) return null;

  const tempDir = `/tmp/video_cuts_${videoId}`;
  const localVideoPath = `${tempDir}/original_video.mp4`;
  const finalCutPath = `${tempDir}/cut_video.mp4`;

  try {
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

    await downloadVideo(videoUrl, localVideoPath);
    await removeDeletedSegments(
      localVideoPath,
      updatedUtterances,
      finalCutPath
    );

    const cutVideoFileName = `cut_${videoId}_${Date.now()}.mp4`;
    const uploadedUrl = await uploadLocalFileToBackblaze(
      finalCutPath,
      cutVideoFileName
    );

    await Video.findByIdAndUpdate(videoId, {
      videoUrl: uploadedUrl,
    });

    return uploadedUrl;
  } catch (e) {
    console.error("Video cutting failed:", e);
    return null;
  } finally {
    try {
      if (fs.existsSync(tempDir))
        fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {}
  }
}

export async function updateVideoRecord(videoId: string, payload: any) {
  await Video.findByIdAndUpdate(videoId, payload);
}
