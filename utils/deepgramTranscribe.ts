import { createClient } from "@deepgram/sdk";

export const transcribeVideo = async (videoUrl: string) => {
  try {
    if (!process.env.DEEPGRAM_KEY) {
      throw new Error("DEEPGRAM_KEY is not set in environment variables");
    }

    const deepgram = createClient(process.env.DEEPGRAM_KEY);

    const { result, error } = await deepgram.listen.prerecorded.transcribeUrl(
      {
        url: videoUrl,
      },
      {
        model: "nova-2",
        smart_format: true,
        punctuate: true,
        utterances: true,
      }
    );

    if (error) {
      console.error("❌ Deepgram API error:", error);
      throw error;
    }

    if (!result) {
      throw new Error("No result received from Deepgram");
    }

    const transcript =
      result?.results?.channels?.[0]?.alternatives?.[0]?.transcript || "";
    const words = result?.results?.channels?.[0]?.alternatives?.[0]?.words;
    const utterances = result?.results?.utterances;

    console.log("✅ Deepgram transcription completed");

    return {
      transcript,
      words,
      utterances,
      fullResult: result,
    };
  } catch (error: any) {
    console.error("❌ Deepgram transcription failed:", error?.message);
    throw error;
  }
};
