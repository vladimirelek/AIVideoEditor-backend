interface DeepgramUtterance {
  transcript: string;
  start: number;
  end: number;
  confidence: number;
  speaker?: number;
}

const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}:${String(secs).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
};

export const deepgramToVtt = (utterances: DeepgramUtterance[]): string => {
  let vtt = "WEBVTT\n\n";

  utterances.forEach((utterance, index) => {
    vtt += `${index + 1}\n`;
    vtt += `${formatTime(utterance.start)} --> ${formatTime(utterance.end)}\n`;
    vtt += `${utterance.transcript}\n\n`;
  });

  return vtt;
};

export default deepgramToVtt;
