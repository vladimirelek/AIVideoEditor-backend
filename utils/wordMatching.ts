import { Word } from "../types/Utterance";

export interface WordWithDeleted {
  word: string;
  start: number;
  end: number;
  confidence: number;
  punctuated_word?: string;
  deleted: boolean;
}

const longestCommonSubsequence = (
  words1: string[],
  words2: string[]
): boolean[] => {
  const m = words1.length;
  const n = words2.length;
  const dp: number[][] = Array(m + 1)
    .fill(0)
    .map(() => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (words1[i - 1].toLowerCase() === words2[j - 1].toLowerCase()) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const matches: boolean[] = Array(m).fill(false);
  let i = m;
  let j = n;

  while (i > 0 && j > 0) {
    if (words1[i - 1].toLowerCase() === words2[j - 1].toLowerCase()) {
      matches[i - 1] = true;
      i--;
      j--;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  return matches;
};

export const markDeletedWordsUsingLCS = (
  utterances: any[],
  cleanedTranscript: string[]
): any[] => {
  if (cleanedTranscript.length === 0) {
    return utterances;
  }

  // Collect all words from all utterances in order
  const allOriginalWords: any[] = [];
  let wordIndex = 0;

  utterances.forEach((utterance) => {
    const words = utterance.words || [];
    words.forEach((word: any) => {
      allOriginalWords.push({ ...word, utteranceIndex: wordIndex });
    });
    wordIndex++;
  });

  const allOriginalWordStrings = allOriginalWords.map((w: any) => w.word);

  // Match all words against cleaned transcript using LCS
  const allMatches = longestCommonSubsequence(
    allOriginalWordStrings,
    cleanedTranscript
  );

  // Now assign deletion status back to each utterance
  let globalWordIndex = 0;
  return utterances.map((utterance) => {
    const updatedWords = (utterance.words || []).map((w: any) => {
      const deleted = !allMatches[globalWordIndex++];
      return {
        ...w,
        deleted,
      };
    });

    // Check if all words in this utterance are deleted
    const allWordsDeleted =
      updatedWords.length > 0 && updatedWords.every((w: Word) => w.deleted);

    return {
      ...utterance,
      words: updatedWords,
      deleted: allWordsDeleted,
    };
  });
};
