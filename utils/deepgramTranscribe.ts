import { createClient } from "@deepgram/sdk";

const deepgram = createClient(process.env.DEEPGRAM_KEY || "");

export const transcribeVideo = async (videoUrl: string) => {
  try {
    console.log("🎤 Starting Deepgram transcription for:", videoUrl);

    const { result, error } = await deepgram.listen.prerecorded.transcribeUrl(
      {
        url: videoUrl,
      },
      {
        model: "nova-2",
        smart_format: true,
        punctuate: true,
        paragraphs: true,
        utterances: true,
        diarize: true,
      }
    );

    if (error) {
      console.error("❌ Deepgram transcription error:", error);
      throw error;
    }

    console.log("✅ Deepgram transcription completed");

    // Extract the transcript
    const transcript =
      result?.results?.channels?.[0]?.alternatives?.[0]?.transcript || "";
    const paragraphs =
      result?.results?.channels?.[0]?.alternatives?.[0]?.paragraphs;
    const utterances = result?.results?.utterances;

    return {
      transcript,
      paragraphs,
      utterances,
      fullResult: result,
    };
  } catch (error) {
    console.error("❌ Failed to transcribe video:", error);
    throw error;
  }
};
