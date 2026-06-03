"use client";

import type { GameConfig, Operation } from "@/app/types";

interface Props {
  config: GameConfig;
  onConfigChange: (partial: Partial<GameConfig>) => void;
  onStart: () => void;
}

const OPERATION_LABELS: { key: Operation; label: string }[] = [
  { key: "addition", label: "足し算" },
  { key: "subtraction", label: "引き算" },
  { key: "multiplication", label: "掛け算" },
];

const QUESTION_PRESETS = [10, 50, 100] as const;

export default function StartOverlay({ config, onConfigChange, onStart }: Props) {
  function toggleOperation(op: Operation) {
    const current = config.operations;
    const next = current.includes(op)
      ? current.filter((o) => o !== op)
      : [...current, op];
    // At least one must remain checked
    if (next.length === 0) return;
    onConfigChange({ operations: next });
  }

  function handleTotalChange(val: number) {
    const clamped = Math.max(1, Math.min(999, val));
    onConfigChange({ totalQuestions: clamped });
  }

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="スタート画面"
    >
      <div className="flex flex-col items-center gap-6 rounded-2xl bg-white/95 p-8 shadow-2xl w-80 max-w-full">
        <h2 className="text-2xl font-bold tracking-widest text-gray-800">
          ARITHMETIC
        </h2>

        {/* Operation checkboxes */}
        <fieldset className="flex flex-col gap-3 self-start w-full">
          <legend className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">
            計算の種類
          </legend>
          {OPERATION_LABELS.map(({ key, label }) => (
            <label
              key={key}
              className="flex items-center gap-3 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                className="w-5 h-5 accent-indigo-600 cursor-pointer"
                checked={config.operations.includes(key)}
                onChange={() => toggleOperation(key)}
              />
              <span className="text-base text-gray-700">{label}</span>
            </label>
          ))}
        </fieldset>

        {/* Total questions */}
        <div className="flex flex-col gap-2 self-start w-full">
          <label
            htmlFor="totalQuestions"
            className="text-sm font-semibold text-gray-500 uppercase tracking-wide"
          >
            出題数
          </label>

          {/* Preset radio buttons */}
          <div className="flex gap-4">
            {QUESTION_PRESETS.map((preset) => (
              <label
                key={preset}
                className="flex items-center gap-1.5 cursor-pointer select-none"
              >
                <input
                  type="radio"
                  name="questionPreset"
                  className="w-4 h-4 accent-indigo-600 cursor-pointer"
                  checked={config.totalQuestions === preset}
                  onChange={() => handleTotalChange(preset)}
                />
                <span className="text-sm text-gray-700">{preset}問</span>
              </label>
            ))}
          </div>

          {/* Numeric input with stepper */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-gray-200 text-gray-700 font-bold text-lg hover:bg-gray-300 transition-colors"
              onClick={() => handleTotalChange(config.totalQuestions - 1)}
              aria-label="出題数を減らす"
            >
              −
            </button>
            <input
              id="totalQuestions"
              type="number"
              min={1}
              max={999}
              value={config.totalQuestions}
              onChange={(e) => handleTotalChange(parseInt(e.target.value, 10) || 1)}
              className="w-16 text-center text-lg font-bold text-gray-800 border border-gray-300 rounded-lg py-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-gray-200 text-gray-700 font-bold text-lg hover:bg-gray-300 transition-colors"
              onClick={() => handleTotalChange(config.totalQuestions + 1)}
              aria-label="出題数を増やす"
            >
              ＋
            </button>
            <span className="text-gray-600 text-sm">問</span>
          </div>
        </div>

        {/* Start button */}
        <button
          type="button"
          onClick={onStart}
          className="mt-2 w-full rounded-xl bg-indigo-600 py-3 text-xl font-bold text-white shadow-md hover:bg-indigo-700 active:scale-95 transition-all"
        >
          START
        </button>
      </div>
    </div>
  );
}
