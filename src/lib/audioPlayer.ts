/** 直接播放教育部《臺灣台語常用詞辭典》網站上的真人錄音（CC BY-ND 3.0 TW，不下載、不轉檔、不改作） */
const MOE_AUDIO_BASE = 'https://sutian.moe.edu.tw/media/senn/mp3/imtong/subak';

let currentAudio: HTMLAudioElement | null = null;

export function getMoeAudioUrl(entryId?: string): string | null {
  const id = entryId?.trim() ?? '';
  if (!/^[1-9]\d*$/.test(id)) return null;
  return `${MOE_AUDIO_BASE}/${Math.floor(Number(id) / 1000)}/${id}.mp3`;
}

export function stopMoeAudio(): void {
  currentAudio?.pause();
  currentAudio = null;
}

export async function playMoeAudio(entryId?: string): Promise<boolean> {
  const url = getMoeAudioUrl(entryId);
  if (!url) return false;
  stopMoeAudio();
  try {
    const audio = new Audio(url);
    currentAudio = audio;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}
