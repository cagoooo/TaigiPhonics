interface QuestionSourceNoteProps {
  builtinCount: number;
}

/** 題目來源說明：讓老師一眼看懂題目是自編練習題，不是歷屆試題或官方審定題庫 */
export function QuestionSourceNote({ builtinCount }: QuestionSourceNoteProps) {
  const items = [
    {
      icon: '✍️',
      title: '取材自辭典的自編練習題',
      body: `內建 ${builtinCount.toLocaleString('zh-TW')} 題的詞目、音讀與釋義都取自教育部《臺灣台語常用詞辭典》，由程式挑詞編成「漢字寫臺羅」和「臺羅寫漢字」`,
    },
    {
      icon: '📅',
      title: '不是歷屆試題，沒有年份',
      body: '題庫沒有收錄任何一年的考卷；常用詞可能剛好和過去試題相同，目前尚未與歷屆試題逐題比對',
    },
    {
      icon: '🏛️',
      title: '不是教育部審定的題庫',
      body: '題目與選項由本站自編，教育部沒有參與出題或審題；國小組、國中組是依詞語常見程度和難度分的，不代表大會命題範圍；辭典列了兩種腔口或又唸作的字音，已經避開不考',
    },
  ];

  return (
    <section aria-labelledby="question-source-title" className="paper-card p-5 space-y-3.5">
      <h2 id="question-source-title" className="text-lg font-extrabold text-[#0e5263]">
        📖 題目怎麼來的？
      </h2>
      <ul className="grid grid-cols-1 lg:grid-cols-3 gap-3 list-none p-0">
        {items.map((item) => (
          <li key={item.title} className="flex items-start gap-3 p-4 rounded-2xl bg-[#fbf8f1] border border-[#e3d9c5]">
            <span className="text-xl leading-none mt-0.5 shrink-0" aria-hidden="true">
              {item.icon}
            </span>
            <div className="min-w-0">
              <strong className="block text-sm font-extrabold text-[#0e5263]">{item.title}</strong>
              <span className="block text-sm text-slate-700 mt-1 leading-relaxed">{item.body}</span>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-sm text-slate-700 leading-relaxed">
        發現讀音或用字有疑問時，請以教育部
        <a
          href="https://sutian.moe.edu.tw/zh-hant/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#c84b31] underline underline-offset-2 mx-0.5"
        >
          《臺灣台語常用詞辭典》
        </a>
        公布的內容為準
      </p>
    </section>
  );
}
