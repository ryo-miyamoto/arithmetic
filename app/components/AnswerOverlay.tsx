"use client";

import type { QuestionRecord } from "@/app/types";
import { operationSymbol } from "@/app/utils/format";

interface Props {
  record: QuestionRecord;
  onNext: () => void;
}

export default function AnswerOverlay({ record, onNext }: Props) {
  const correct = record.isCorrect;

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="解答結果"
    >
      <div className="flex flex-col items-center gap-6 rounded-2xl bg-white/95 p-8 shadow-2xl w-80 max-w-full text-center">
        {/* Result indicator */}
        {correct ? (
          <p className="text-4xl font-extrabold text-green-500">〇　正解</p>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <p className="text-4xl font-extrabold text-red-500">×　不正解</p>
            <p className="text-lg text-gray-700">
              正解: <span className="font-bold text-gray-900">{record.correctAnswer}</span>
            </p>
          </div>
        )}

        {/* Question recap */}
        <p className="text-base text-gray-500">
          {record.num1} {operationSymbol(record.operation)} {record.num2} = {record.userAnswer ?? "（未入力）"}
        </p>

        <button
          type="button"
          onClick={onNext}
          className="w-full rounded-xl bg-indigo-600 py-3 text-xl font-bold text-white shadow-md hover:bg-indigo-700 active:scale-95 transition-all"
        >
          次へ
        </button>
      </div>
    </div>
  );
}
