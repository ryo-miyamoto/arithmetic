"use client";

import type { QuestionRecord } from "@/app/types";
import { operationSymbol, formatMs, scorePercent } from "@/app/utils/format";

interface Props {
  records: QuestionRecord[];
  totalElapsedMs: number;
  onRetry: () => void;
}

export default function ResultScreen({ records, totalElapsedMs, onRetry }: Props) {
  const correctCount = records.filter((r) => r.isCorrect).length;
  const percent = scorePercent(correctCount, records.length);

  return (
    // 画面全体を覆う — 縦方向は flex col で管理し、テーブルだけスクロール
    <div className="absolute inset-0 z-20 flex flex-col bg-black/70 backdrop-blur-sm">
      <div className="flex flex-col flex-1 min-h-0 w-full max-w-xl mx-auto bg-white rounded-none sm:rounded-2xl sm:my-8 shadow-2xl overflow-hidden">

        {/* ── 固定ヘッダー ── */}
        <div className="bg-indigo-600 py-4 px-6 text-white text-center shrink-0">
          <h2 className="text-2xl font-extrabold tracking-widest">結果</h2>
        </div>

        {/* ── 固定サマリー ── */}
        <div className="grid grid-cols-2 gap-4 p-4 border-b border-gray-100 shrink-0">
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-500 uppercase tracking-wide">正解率</span>
            <span className="text-4xl font-extrabold text-indigo-600">{percent}%</span>
            <span className="text-xs text-gray-500">
              {correctCount} / {records.length} 問
            </span>
          </div>
          <div className="flex flex-col items-center justify-center">
            <span className="text-xs text-gray-500 uppercase tracking-wide">合計時間</span>
            <span className="text-xl font-bold text-gray-800 tabular-nums">{formatMs(totalElapsedMs)}</span>
          </div>
        </div>

        {/* ── リトライボタン（サマリーと一覧の間） ── */}
        <div className="px-4 py-3 border-b border-gray-100 shrink-0">
          <button
            type="button"
            onClick={onRetry}
            className="w-full rounded-xl bg-indigo-600 py-3 text-lg font-bold text-white shadow-md hover:bg-indigo-700 active:scale-95 transition-all"
          >
            リトライ
          </button>
        </div>

        {/* ── スクロール可能な問題一覧 ── */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 bg-gray-50 z-10">
              <tr className="text-gray-500 text-xs uppercase tracking-wide">
                <th className="py-2 px-2 text-center whitespace-nowrap">#</th>
                <th className="py-2 px-2 text-left whitespace-nowrap">問題</th>
                <th className="py-2 px-2 text-center whitespace-nowrap">正答</th>
                <th className="py-2 px-2 text-center whitespace-nowrap">回答</th>
                <th className="py-2 px-1 text-center whitespace-nowrap">時間</th>
                <th className="py-2 px-2 text-center whitespace-nowrap">結果</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr
                  key={r.id}
                  className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  {/* # */}
                  <td className="py-2 px-2 text-center text-gray-400 whitespace-nowrap">
                    {i + 1}
                  </td>
                  {/* 問題 */}
                  <td className="py-2 px-2 font-mono text-gray-800 whitespace-nowrap">
                    {r.num1} {operationSymbol(r.operation)} {r.num2}
                  </td>
                  {/* 正答 */}
                  <td className="py-2 px-2 text-center font-bold text-gray-800 whitespace-nowrap">
                    {r.correctAnswer}
                  </td>
                  {/* 回答 */}
                  <td
                    className={`py-2 px-2 text-center font-bold whitespace-nowrap ${
                      r.isCorrect ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {r.userAnswer ?? "−"}
                  </td>
                  {/* 時間 — フォントを小さくして幅を節約 */}
                  <td className="py-2 px-1 text-center text-[10px] text-gray-500 tabular-nums whitespace-nowrap">
                    {formatMs(r.elapsedMs)}
                  </td>
                  {/* 結果 */}
                  <td className="py-2 px-2 text-center whitespace-nowrap">
                    {r.isCorrect ? (
                      <span className="text-green-500 font-bold">〇</span>
                    ) : (
                      <span className="text-red-500 font-bold">×</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
