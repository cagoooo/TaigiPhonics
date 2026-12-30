import type { PrintJobConfig, Question } from '../types';
import { splitPhrase } from '../lib/phrase';
import { TailoText } from './TailoText';

interface PaperSectionProps {
  title: string;
  questions: Question[];
  showAnswers: boolean;
  vertical: boolean;
  newPage?: boolean;
}

/** 一個大題：橫書是一列四題，直書是一列十題、由右往左排 */
function PaperSection({ title, questions, showAnswers, vertical, newPage = false }: PaperSectionProps) {
  if (questions.length === 0) return null;
  const answerClass = showAnswers ? 'print-answer-red' : '';
  const answerOf = (q: Question) =>
    showAnswers && <span className={q.type === 'sound' ? 'font-tailo' : undefined}>{q.answer}</span>;

  return (
    <div className={newPage ? 'print-page-break' : ''}>
      <div className="print-section-title">{title}</div>
      {vertical ? (
        <div className="print-vertical-grid">
          {questions.map((q, i) => (
            <div key={q.id} className="print-vertical-item">
              <span className="print-vertical-no">{i + 1}</span>
              <span className="print-vertical-text">{renderPromptForPrint(q)}</span>
              <span className={`print-vertical-box ${answerClass}`}>{answerOf(q)}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="print-grid-200">
          {questions.map((q, i) => (
            <div key={q.id} className="print-cell">
              <span>
                {i + 1}. {renderPromptForPrint(q)}
              </span>
              <span className={`print-write-box ${answerClass}`}>{answerOf(q)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface PrintableReportProps {
  job: PrintJobConfig | null;
}

function renderPromptForPrint(q: Question) {
  if (q.type === 'shape') {
    const [before, after = ''] = q.phrase.split(/（\s*）/);
    return (
      <span>
        {before}（<span className="font-tailo">{q.targetChar}</span>）{after}
      </span>
    );
  }
  const parts = splitPhrase(q.phrase, q.targetChar, q.targetIndex);
  if (!parts) return <span>{q.phrase}</span>;
  return (
    <span>
      {parts[0]}
      <strong style={{ textDecoration: 'underline', textUnderlineOffset: '2px' }}>{parts[1]}</strong>
      {parts[2]}
    </span>
  );
}

export function PrintableReport({ job }: PrintableReportProps) {
  if (!job) {
    return <div id="printable-report" aria-hidden="true" />;
  }

  const sounds = job.questions.filter((q) => q.type === 'sound');
  const shapes = job.questions.filter((q) => q.type === 'shape');
  const vertical = job.layout === 'vertical';
  const today = new Date().toLocaleDateString('zh-TW');

  return (
    <div id="printable-report">
      <div className="print-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
          <h1 style={{ fontSize: '14.5pt', fontWeight: 800, margin: 0 }}>{job.title}</h1>
          <span style={{ fontSize: '9.5pt', whiteSpace: 'nowrap' }}>
            {job.headerOrg?.trim() || '桃園市龍潭區石門國民小學 語文競賽培訓'}
          </span>
        </div>
        {job.subtitle && (
          <div style={{ fontSize: '9pt', marginTop: '4px', color: '#334155' }}>{job.subtitle}</div>
        )}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '6px',
            paddingTop: '5px',
            borderTop: '1px dashed #64748b',
            fontSize: '9.5pt',
          }}
        >
          <span>選手／班級座號：{job.studentLabel || '____________________'}</span>
          <span>日期：{today}</span>
          <span>寫臺羅：____ 分 ｜ 寫漢字：____ 分 ｜ 總分：______ 分</span>
        </div>
      </div>

      {job.kind === 'wrongSheet' ? (
        <div>
          <div className="print-section-title">
            📕 錯字訂正清單（共 {job.questions.length} 題）
          </div>
          {job.questions.map((q, idx) => (
            <div key={q.id} className="print-wrong-row">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '11pt' }}>
                  <strong>{idx + 1}.</strong> [{q.type === 'sound' ? '寫臺羅' : '寫漢字'}] {renderPromptForPrint(q)}
                  <span style={{ marginLeft: '10px' }} className="print-answer-red">
                    正解：<span className={q.type === 'sound' ? 'font-tailo' : undefined}>{q.answer}</span>
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <span className="print-write-box">&nbsp;</span>
                  <span className="print-write-box">&nbsp;</span>
                  <span className="print-write-box">&nbsp;</span>
                </div>
              </div>
              <div style={{ fontSize: '9pt', color: '#334155', marginTop: '3px' }}>
                詞義：{q.definition}　<TailoText>{q.explanation}</TailoText>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <PaperSection
            title={`壹、漢字書寫標音（共 ${sounds.length} 題，寫出底線字的臺羅，一律標本調）`}
            questions={sounds}
            showAnswers={job.showAnswers}
            vertical={vertical}
          />
          <PaperSection
            title={`貳、標音書寫漢字（共 ${shapes.length} 題，看臺羅寫出漢字，用字依教育部臺灣台語常用詞辭典）`}
            questions={shapes}
            showAnswers={job.showAnswers}
            vertical={vertical}
            newPage={sounds.length >= (vertical ? 30 : 80)}
          />
        </>
      )}
    </div>
  );
}
