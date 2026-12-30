import { ExternalLink } from 'lucide-react';
import { getMoeStrokeUrl } from '../data/questions';

/** 教育部筆順網站的連結；網站沒收錄的字就不顯示，免得點了撲空 */
export function StrokeLink({ char, label = '筆順' }: { char: string; label?: string }) {
  const url = getMoeStrokeUrl(char);
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="px-2.5 py-1 rounded-lg bg-white border border-[#d6c9b2] text-xs font-bold text-[#c84b31] inline-flex items-center gap-1"
    >
      {label} <ExternalLink className="w-3 h-3" />
    </a>
  );
}
