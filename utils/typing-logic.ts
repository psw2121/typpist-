export type KeyStatsType = Record<string, { correct: number, errors: number }>;

export interface TypingResult {
  rawWpm: number;
  netWpm: number;
  accuracy: number;
  errorRate: number;
  durationMs: number;
  correctChars: number;
  incorrectChars: number;
  keyStats?: KeyStatsType;
}

export const FINGER_MAP: Record<string, string> = {
  Q: "Left Pinky", A: "Left Pinky", Z: "Left Pinky",
  W: "Left Ring", S: "Left Ring", X: "Left Ring",
  E: "Left Middle", D: "Left Middle", C: "Left Middle",
  R: "Left Index", F: "Left Index", V: "Left Index", T: "Left Index", G: "Left Index", B: "Left Index",
  Y: "Right Index", H: "Right Index", N: "Right Index", U: "Right Index", J: "Right Index", M: "Right Index",
  I: "Right Middle", K: "Right Middle", ",": "Right Middle",
  O: "Right Ring", L: "Right Ring", ".": "Right Ring",
  P: "Right Pinky", ";": "Right Pinky", "/": "Right Pinky"
};

export function calculateWpm(
  startTime: number,
  endTime: number,
  correctChars: number,
  incorrectChars: number,
  keyStats?: KeyStatsType
): TypingResult {
  const durationMs = endTime - startTime;
  const durationMins = durationMs / 60000;
  if (durationMins === 0) return { rawWpm: 0, netWpm: 0, accuracy: 0, errorRate: 0, durationMs: 0, correctChars: 0, incorrectChars: 0 };

  const totalChars = correctChars + incorrectChars;
  if (totalChars === 0) return { rawWpm: 0, netWpm: 0, accuracy: 0, errorRate: 0, durationMs, correctChars: 0, incorrectChars: 0 };
  
  // Standard calculation: 5 chars = 1 word
  const rawWpm = (totalChars / 5) / durationMins;
  const errorRate = incorrectChars / totalChars;
  const accuracy = (correctChars / totalChars) * 100;

  // Custom penalty formatting based on speed brackets
  let penaltyFactor = 1.0;
  if (rawWpm >= 300) penaltyFactor = 0.6;
  else if (rawWpm >= 200) penaltyFactor = 0.7;
  else if (rawWpm >= 100) penaltyFactor = 0.85;

  let netWpm = rawWpm;
  if (accuracy < 97) {
    netWpm = rawWpm - (rawWpm * errorRate * penaltyFactor);
  }

  return {
    rawWpm: Math.round(rawWpm),
    netWpm: Math.max(0, Math.round(netWpm)),
    accuracy: Number(accuracy.toFixed(2)),
    errorRate,
    durationMs,
    correctChars,
    incorrectChars,
    keyStats
  };
}
