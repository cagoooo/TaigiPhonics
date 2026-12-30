import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { getMoeAudioUrl, playMoeAudio } from '../lib/audioPlayer';

interface AudioPlayButtonProps {
  entryId?: string;
  label?: string;
  compact?: boolean;
}

export function AudioPlayButton({ entryId, label = '聽發音', compact = false }: AudioPlayButtonProps) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!getMoeAudioUrl(entryId)) return null;

  const handlePlay = async () => {
    setFailed(false);
    setPlaying(true);
    const ok = await playMoeAudio(entryId);
    if (!ok) setFailed(true);
    setTimeout(() => setPlaying(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={() => void handlePlay()}
      className={`inline-flex items-center gap-1 rounded-full border font-bold cursor-pointer transition ${
        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'
      } ${
        playing
          ? 'bg-[#2d6a4f] text-white border-[#2d6a4f]'
          : failed
            ? 'bg-slate-100 text-slate-500 border-slate-300'
            : 'bg-[#eaf5ef] hover:bg-[#d8efe2] text-[#1b4332] border-[#b7e4c7]'
      }`}
      title="播放教育部《臺灣台語常用詞辭典》的真人發音"
    >
      <Volume2 className={`w-3.5 h-3.5 ${playing ? 'animate-pulse' : ''}`} />
      <span>{playing ? '播放中…' : failed ? '音檔暫時無法播放' : label}</span>
    </button>
  );
}
