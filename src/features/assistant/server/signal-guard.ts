const SIGNAL_PATTERNS = [
  /\bshould i (buy|sell|long|short|enter|exit|close|hold|go long|go short)\b/i,
  /\b(buy|sell|trade) signals?\b/i,
  /\b(price|market) (prediction|forecast|target)s?\b/i,
  /\bwhere (is|will) .{0,30}\b(price|market|it)\b.{0,20}\b(go|head|be)\b/i,
  /\bwill .{0,30}\b(go up|go down|rise|fall|pump|dump|moon|crash|break out)\b/i,
  /\b(what|which) (coin|stock|pair|symbol|asset)s? (should|to) (i )?(buy|sell|trade)\b/i,
  /\b(give|tell) me (an? )?(entry|exit|target|stop)\b/i,
  /\bhow (much|many) should i (buy|sell|risk)\b/i,
];

export const SIGNAL_REPLY =
  "I can't give buy or sell signals, price predictions or trade instructions. I can help you look at your own history, for example which setups, symbols or hours have worked for you, or how you trade after a loss. What would you like to look at?";

export function asksForSignal(text: string): boolean {
  return SIGNAL_PATTERNS.some((pattern) => pattern.test(text));
}
