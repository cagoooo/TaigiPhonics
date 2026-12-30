import { Component, type ErrorInfo, type ReactNode } from 'react';

const SELF_HEAL_KEY = 'taigi_phonics_chunk_self_heal';

export function isChunkLoadError(message: string): boolean {
  return /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i.test(
    message,
  );
}

export async function attemptChunkSelfHeal(): Promise<boolean> {
  try {
    const last = Number(sessionStorage.getItem(SELF_HEAL_KEY) || '0');
    if (Date.now() - last < 30_000) return false;
    sessionStorage.setItem(SELF_HEAL_KEY, String(Date.now()));
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => undefined)));
    }
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || '畫面載入異常' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (isChunkLoadError(error?.message || '')) {
      void attemptChunkSelfHeal();
      return;
    }
    console.error('[TaigiPhonics ErrorBoundary]', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#fbf8f1]">
        <div className="paper-card max-w-md w-full p-6 text-center space-y-4">
          <div className="text-4xl">🔄</div>
          <h1 className="text-xl font-extrabold text-[#0e5263]">畫面剛更新，需要重新載入</h1>
          <p className="text-sm text-slate-600 m-0">
            這通常是新版題庫剛上線造成的暫時快取差異，點下方按鈕重新整理就會恢復，你的練習紀錄都在本機安全保存！
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="neo-press px-6 py-2.5 rounded-full bg-[#c84b31] text-white text-sm font-bold cursor-pointer"
          >
            立即重新整理
          </button>
        </div>
      </div>
    );
  }
}
