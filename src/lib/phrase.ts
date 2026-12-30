/**
 * 把詞語切成「前段、考的字、後段」。
 * 台語用字有些在擴充區（例：𨑨、𤆬），JavaScript 一個字會算成兩格，所以要逐字切，不能用 slice 直接切字串
 */
export function splitPhrase(
  phrase: string,
  targetChar: string,
  targetIndex?: number,
): [string, string, string] | null {
  const chars = Array.from(phrase);
  const idx = targetIndex !== undefined && targetIndex >= 0 ? targetIndex : chars.indexOf(targetChar);
  if (idx < 0 || idx >= chars.length) return null;
  return [chars.slice(0, idx).join(''), chars[idx], chars.slice(idx + 1).join('')];
}
