"use client";

import { formatMs } from "@/app/utils/format";

interface Props {
  currentMs: number;
  totalMs: number;
  questionNumber: number;
  totalQuestions: number;
  isPaused: boolean;
  onTogglePause: () => void;
  onAbort: () => void;
}

export default function TimerDisplay({
  currentMs,
  totalMs,
  questionNumber,
  totalQuestions,
  isPaused,
  onTogglePause,
  onAbort,
}: Props) {
  return (
    <div className="flex items-center justify-between w-full text-sm text-gray-500 px-1 gap-2">
      {/* 問題番号 */}
      <span className="whitespace-nowrap shrink-0">
        問題{" "}
        <span className="font-bold text-gray-700">
          {questionNumber} / {totalQuestions}
        </span>
      </span>

      {/* タイマー */}
      <div className="flex gap-3 items-center">
        <span className="flex flex-col items-center">
          <span className="text-xs text-gray-400">個別</span>
          <span className="font-mono font-semibold text-gray-700 w-[7.5rem] text-right tabular-nums">
            {formatMs(currentMs)}
          </span>
        </span>
        <span className="flex flex-col items-center">
          <span className="text-xs text-gray-400">合計</span>
          <span className="font-mono font-semibold text-gray-700 w-[7.5rem] text-right tabular-nums">
            {formatMs(totalMs)}
          </span>
        </span>
      </div>

      {/* 一時停止 / 再開ボタン・中断ボタン */}
      <div className="flex gap-1 shrink-0">
        <button
          type="button"
          onClick={onTogglePause}
          className={`w-20 whitespace-nowrap text-center rounded-lg px-3 py-1 text-xs font-bold transition-all active:scale-95 ${
            isPaused
              ? "bg-green-100 text-green-700 hover:bg-green-200"
              : "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
          }`}
          aria-label={isPaused ? "タイマーを再開する" : "タイマーを一時停止する"}
          aria-pressed={isPaused}
        >
          {isPaused ? "再開" : "一時停止"}
        </button>
        <button
          type="button"
          onClick={onAbort}
          disabled={isPaused}
          className="whitespace-nowrap rounded-lg bg-red-100 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-200 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="ゲームを中断して結果を表示"
        >
          中断
        </button>
      </div>
    </div>
  );
}
