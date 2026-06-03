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
    <div className="flex flex-col w-full gap-1 text-sm text-gray-500 px-1">
      {/* 上段: 問題番号 + タイマー */}
      <div className="flex items-center justify-between gap-2">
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
      </div>

      {/* 下段: ボタン群 */}
      <div className="flex gap-2 justify-end">
        {/* 一時停止ボタン — 一時停止中はテキスト・見た目を変えず無効化 */}
        <button
          type="button"
          onClick={isPaused ? undefined : onTogglePause}
          disabled={isPaused}
          className="w-20 whitespace-nowrap text-center rounded-lg px-3 py-1 text-xs font-bold transition-all active:scale-95 bg-yellow-100 text-yellow-700 hover:bg-yellow-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
          aria-label="タイマーを一時停止する"
        >
          一時停止
        </button>
        <button
          type="button"
          onClick={onAbort}
          disabled={isPaused}
          className="whitespace-nowrap rounded-lg bg-red-100 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-200 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
          aria-label="ゲームを中断して結果を表示"
        >
          中断
        </button>
      </div>
    </div>
  );
}
