const TAILO_RUN = /([A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F\u0300-\u036F0-9]*(?:[-\s,]+[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F\u0300-\u036F0-9]*)*)/;

/**
 * 內文裡的臺羅改用專用字型顯示。
 * 有些中文字型會把調號畫偏（lāu 看起來像標在 a 和 u 中間），教調號的網站不能讓學生看錯
 */
export function TailoText({ children }: { children: string | null }) {
  return (
    <>
      {(children ?? '').split(TAILO_RUN).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="font-tailo">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
