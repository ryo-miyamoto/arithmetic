"use client";

import { useRef, useCallback } from "react";

interface Props {
  onDigit: (digit: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  /** Allow negative input (subtraction can yield negative results) */
  allowMinus?: boolean;
  onToggleMinus?: () => void;
}

// Minimum interval between successive button presses (ms)
const DEBOUNCE_MS = 150;

// Numpad layout: rows of buttons
// Row 1: 1 2 3
// Row 2: 4 5 6
// Row 3: 7 8 9
// Row 4: (minus) 0 (blank)
const DIGIT_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];

export default function NumPad({
  onDigit,
  onClear,
  onSubmit,
  allowMinus = true,
  onToggleMinus,
}: Props) {
  // Track the last press time per button key
  const lastPressRef = useRef<Map<string, number>>(new Map());

  // Returns a debounced click handler for the given key
  const makeHandler = useCallback(
    (key: string, handler: () => void) => () => {
      const now = Date.now();
      const last = lastPressRef.current.get(key) ?? 0;
      if (now - last < DEBOUNCE_MS) return;
      lastPressRef.current.set(key, now);
      handler();
    },
    []
  );

  return (
    <div className="flex flex-col items-center gap-2" role="group" aria-label="テンキー">
      {/* Digit rows */}
      {DIGIT_ROWS.map((row, ri) => (
        <div key={ri} className="flex gap-2">
          {row.map((d) => (
            <button
              key={d}
              type="button"
              onClick={makeHandler(d, () => onDigit(d))}
              aria-label={d}
              className="w-16 h-14 rounded-xl bg-white border border-gray-200 text-2xl font-bold text-gray-800 shadow-sm hover:bg-indigo-50 active:scale-95 transition-all"
            >
              {d}
            </button>
          ))}
        </div>
      ))}

      {/* Bottom row: ±  0  (blank) */}
      <div className="flex gap-2">
        {allowMinus && onToggleMinus ? (
          <button
            type="button"
            onClick={makeHandler("±", onToggleMinus)}
            aria-label="符号切替"
            className="w-16 h-14 rounded-xl bg-white border border-gray-200 text-xl font-bold text-gray-500 shadow-sm hover:bg-indigo-50 active:scale-95 transition-all"
          >
            ±
          </button>
        ) : (
          <div className="w-16 h-14" />
        )}

        <button
          type="button"
          onClick={makeHandler("0", () => onDigit("0"))}
          aria-label="0"
          className="w-16 h-14 rounded-xl bg-white border border-gray-200 text-2xl font-bold text-gray-800 shadow-sm hover:bg-indigo-50 active:scale-95 transition-all"
        >
          0
        </button>

        {/* Blank filler for grid alignment */}
        <div className="w-16 h-14" />
      </div>

      {/* Action row: Clear / Submit */}
      <div className="flex gap-2 mt-1 w-full justify-center">
        <button
          type="button"
          onClick={makeHandler("clear", onClear)}
          className="flex-1 max-w-[7.5rem] h-14 rounded-xl bg-gray-200 text-base font-bold text-gray-700 shadow-sm hover:bg-gray-300 active:scale-95 transition-all"
        >
          クリア
        </button>
        <button
          type="button"
          onClick={makeHandler("submit", onSubmit)}
          className="flex-1 max-w-[7.5rem] h-14 rounded-xl bg-indigo-600 text-base font-bold text-white shadow-md hover:bg-indigo-700 active:scale-95 transition-all"
        >
          解答
        </button>
      </div>
    </div>
  );
}
