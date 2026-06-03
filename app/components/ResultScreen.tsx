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
    <div className="absolute inset-0 z-20 overflow-y-auto bg-black/70 backdrop-blur-sm flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-indigo-600 py-5 px-6 text-white text-center">
          <h2 className="text-2xl font-extrabold tracking-widest">結果</h2>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-4 p-6 border-b border-gray-100">
          <div className="flex flex-col items-center">
            <span className="text-sm text-gray-500 uppercase tracking-wide">正解率</span>
            <span className="text-4xl font-extrabold text-indigo-600">{percent}%</span>
            <span className="text-sm text-gray-500">
              {correctCount} / {records.length} 問
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-sm text-gray-500 uppercase tracking-wide">合計時間</span>
            <span className="text-2xl font-bold text-gray-800">{formatMs(totalElapsedMs)}</span>
          </div>
        </div>

        {/* Per-question table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wide">
                <th className="py-2 px-3 text-center">#</th>
                <th className="py-2 px-3 text-left">問題</th>
                <th className="py-2 px-3 text-center">正答</th>
                <th className="py-2 px-3 text-center">あなたの答え</th>
                <th className="py-2 px-3 text-center">時間</th>
                <th className="py-2 px-3 text-center">結果</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr
                  key={r.id}
                  className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="py-2 px-3 text-center text-gray-400">{i + 1}</td>
                  <td className="py-2 px-3 font-mono text-gray-800">
                    {r.num1} {operationSymbol(r.operation)} {r.num2}
                  </td>
                  <td className="py-2 px-3 text-center font-bold text-gray-800">
                    {r.correctAnswer}
                  </td>
                  <td
                    className={`py-2 px-3 text-center font-bold ${
                      r.isCorrect ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {r.userAnswer ?? "−"}
                  </td>
                  <td className="py-2 px-3 text-center text-gray-500">
                    {formatMs(r.elapsedMs)}
                  </td>
                  <td className="py-2 px-3 text-center text-lg">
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

        {/* Retry button */}
        <div className="p-6 text-center">
          <button
            type="button"
            onClick={onRetry}
            className="w-full rounded-xl bg-indigo-600 py-3 text-xl font-bold text-white shadow-md hover:bg-indigo-700 active:scale-95 transition-all"
          >
            リトライ
          </button>
        </div>
      </div>
    </div>
  );
}
