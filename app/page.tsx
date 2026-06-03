"use client";

import { useEffect, useCallback } from "react";
import { useArithmetic } from "@/app/hooks/useArithmetic";
import StartOverlay from "@/app/components/StartOverlay";
import AnswerOverlay from "@/app/components/AnswerOverlay";
import ResultScreen from "@/app/components/ResultScreen";
import NumPad from "@/app/components/NumPad";
import TimerDisplay from "@/app/components/TimerDisplay";
import { operationSymbol } from "@/app/utils/format";

export default function Home() {
  const {
    config,
    updateConfig,
    phase,
    isPaused,
    currentQuestion,
    currentInput,
    setCurrentInput,
    records,
    lastRecord,
    currentElapsed,
    totalElapsed,
    startGame,
    submitAnswer,
    nextQuestion,
    abort,
    togglePause,
    retry,
    appendDigit,
    toggleMinus,
    clearInput,
  } = useArithmetic();

  // Keyboard handler — centralised here to avoid autoFocus conflicts on overlay buttons
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Never process keys when start screen is shown
      if (phase === "start") return;

      // answer phase: Enter → next question
      if (phase === "answer") {
        if (e.key === "Enter") {
          e.preventDefault();
          nextQuestion();
        }
        return;
      }

      // result phase: Enter → retry
      if (phase === "result") {
        if (e.key === "Enter") {
          e.preventDefault();
          retry();
        }
        return;
      }

      // question phase
      if (phase === "question") {
        // Space toggles pause
        if (e.key === " ") {
          e.preventDefault();
          togglePause();
          return;
        }

        // All other keys blocked while paused
        if (isPaused) return;

        if (e.key === "Enter") {
          e.preventDefault();
          submitAnswer(currentInput);
          return;
        }

        if (e.key === "Backspace") {
          e.preventDefault();
          setCurrentInput((prev) => prev.slice(0, -1));
          return;
        }

        if (e.key === "-" || e.key === "−") {
          toggleMinus();
          return;
        }

        if (/^\d$/.test(e.key)) {
          appendDigit(e.key);
          return;
        }
      }
    },
    [
      phase,
      isPaused,
      currentInput,
      submitAnswer,
      nextQuestion,
      retry,
      togglePause,
      appendDigit,
      toggleMinus,
      setCurrentInput,
    ]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const questionNumber = records.length + (phase === "question" ? 1 : 0);

  return (
    <div className="relative flex flex-col min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 overflow-hidden">
      {/* ===== Header ===== */}
      <header className="flex items-center justify-center py-4 bg-indigo-600 shadow-md">
        <h1 className="text-2xl font-extrabold tracking-[0.3em] text-white">
          ARITHMETIC
        </h1>
      </header>

      {/* ===== Main area ===== */}
      <main className="flex flex-1 flex-col items-center justify-start gap-6 px-4 py-6 max-w-md mx-auto w-full">
        {/* Timer + pause/abort controls */}
        {(phase === "question" || phase === "answer") && (
          <TimerDisplay
            currentMs={currentElapsed}
            totalMs={totalElapsed}
            questionNumber={questionNumber}
            totalQuestions={config.totalQuestions}
            isPaused={isPaused}
            onTogglePause={togglePause}
            onAbort={abort}
          />
        )}

        {/* Question area */}
        <div className="flex items-center justify-center w-full rounded-2xl bg-white shadow-md py-8 px-4 min-h-[8rem]">
          {currentQuestion && (phase === "question" || phase === "answer") && !isPaused ? (
            <p className="text-5xl font-extrabold text-gray-800 tracking-widest font-mono">
              {currentQuestion.num1}{" "}
              <span className="text-indigo-500">
                {operationSymbol(currentQuestion.operation)}
              </span>{" "}
              {currentQuestion.num2}
            </p>
          ) : (
            <p className="text-2xl text-gray-300 font-bold tracking-widest">
              ーーー
            </p>
          )}
        </div>

        {/* Input area — visually disabled while paused */}
        <div
          className={`flex items-center w-full rounded-2xl bg-white shadow-md px-4 py-3 gap-3 overflow-hidden transition-opacity ${
            isPaused ? "opacity-40" : "opacity-100"
          }`}
        >
          <label
            htmlFor="answer-input"
            className="text-sm font-semibold text-gray-400 whitespace-nowrap shrink-0"
          >
            回答
          </label>
          <input
            id="answer-input"
            type="text"
            inputMode="numeric"
            readOnly
            value={currentInput}
            placeholder="数字を入力"
            aria-label="回答入力"
            aria-disabled={isPaused}
            className="flex-1 min-w-0 text-3xl font-bold font-mono text-gray-800 text-right bg-transparent outline-none placeholder:text-gray-200 leading-none"
          />
        </div>

        {/* Numpad — disabled while paused */}
        <div
          className={`transition-opacity ${isPaused ? "opacity-40 pointer-events-none" : "opacity-100"}`}
          aria-hidden={isPaused}
        >
          <NumPad
            onDigit={appendDigit}
            onClear={clearInput}
            onSubmit={() => submitAnswer(currentInput)}
            allowMinus={true}
            onToggleMinus={toggleMinus}
          />
        </div>

        {/* Pause overlay — clickable resume button */}
        {isPaused && phase === "question" && (
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <button
              type="button"
              onClick={togglePause}
              className="rounded-2xl bg-green-500 px-10 py-6 text-2xl font-extrabold text-white tracking-widest backdrop-blur-sm hover:bg-green-600 active:scale-95 transition-all"
              aria-label="タイマーを再開する"
            >
              ▶ 再開
            </button>
          </div>
        )}
      </main>

      {/* ===== Overlays ===== */}

      {phase === "start" && (
        <StartOverlay
          config={config}
          onConfigChange={updateConfig}
          onStart={startGame}
        />
      )}

      {phase === "answer" && lastRecord && (
        <AnswerOverlay record={lastRecord} onNext={nextQuestion} />
      )}

      {phase === "result" && (
        <ResultScreen
          records={records}
          totalElapsedMs={totalElapsed}
          onRetry={retry}
        />
      )}
    </div>
  );
}
