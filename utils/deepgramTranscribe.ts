import { createClient } from "@deepgram/sdk";

// Helper function to split utterances by punctuation using words array
const splitUtterancesByPunctuation = (originalUtterance: any, words: any[]) => {
  if (!words || words.length === 0) {
    return [originalUtterance];
  }

  const splitUtterances = [];
  let currentSentenceWords = [];
  let currentStart = words[0].start;
  let currentEnd = words[0].end;
  let currentTranscript = "";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const wordText = word.punctuated_word || word.word;

    // Add complete word object to current sentence
    currentSentenceWords.push({
      word: word.word,
      start: word.start,
      end: word.end,
      confidence: word.confidence,
      punctuated_word: word.punctuated_word,
    });
    currentEnd = word.end;
    currentTranscript += (currentTranscript ? " " : "") + wordText;

    // Check if this word ends with sentence-ending punctuation
    if (wordText.match(/[.!?]$/)) {
      // Create utterance for current sentence
      splitUtterances.push({
        start: currentStart,
        end: currentEnd,
        confidence: originalUtterance.confidence,
        channel: originalUtterance.channel,
        transcript: currentTranscript.trim(),
        words: [...currentSentenceWords],
      });

      // Reset for next sentence
      currentSentenceWords = [];
      currentTranscript = "";

      // Set start time for next sentence (start of next word)
      if (i + 1 < words.length) {
        currentStart = words[i + 1].start;
      }
    }
  }

  // Add remaining words as last utterance if any
  if (currentSentenceWords.length > 0) {
    splitUtterances.push({
      start: currentStart,
      end: currentEnd,
      confidence: originalUtterance.confidence,
      channel: originalUtterance.channel,
      transcript: currentTranscript.trim(),
      words: [...currentSentenceWords],
    });
  }

  // If no splits were made, return original utterance
  return splitUtterances.length > 1 ? splitUtterances : [originalUtterance];
};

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
        utterance_end_ms: 1000, // End utterance after 1 second of silence
        utterance_split: 2, // Split utterances more aggressively
        diarize: false, // Disable speaker diarization for better segmentation
        paragraphs: false, // Disable paragraph grouping
        sentences: true, // Enable sentence detection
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
    let utterances = result?.results?.utterances;

    // If any utterance is too long (>10 seconds), split them manually using words
    if (
      utterances &&
      utterances.length > 0 &&
      words &&
      words.length > 0 &&
      utterances.some((utterance) => utterance.end - utterance.start > 10)
    ) {
      console.log(
        "⚠️ Large utterance(s) detected, splitting manually using words..."
      );

      const splitUtterances = [];

      for (const utterance of utterances) {
        if (utterance.end - utterance.start > 10) {
          // Split this utterance using words
          const split = splitUtterancesByPunctuation(utterance, words);
          splitUtterances.push(...split);
        } else {
          // Keep short utterances as they are
          splitUtterances.push(utterance);
        }
      }

      utterances = splitUtterances;
    }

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
