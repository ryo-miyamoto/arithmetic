"use client";

import { useState, useCallback, useRef } from "react";
import type { GameConfig, GamePhase, Operation, QuestionRecord } from "@/app/types";

// Generate a random integer between min and max (inclusive)
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Compute the correct answer for a given operation
function computeAnswer(num1: number, num2: number, op: Operation): number {
  switch (op) {
    case "addition":
      return num1 + num2;
    case "subtraction":
      return num1 - num2;
    case "multiplication":
      return num1 * num2;
  }
}

// Pick a random operation from the enabled list
function pickOperation(ops: Operation[]): Operation {
  return ops[Math.floor(Math.random() * ops.length)];
}

// Generate a new question
function generateQuestion(
  id: number,
  ops: Operation[]
): Omit<QuestionRecord, "userAnswer" | "isCorrect" | "elapsedMs"> {
  const operation = pickOperation(ops);
  const num1 = randomInt(1, 99);
  const num2 = randomInt(1, 99);
  const correctAnswer = computeAnswer(num1, num2, operation);
  return { id, num1, num2, operation, correctAnswer };
}

export function useArithmetic() {
  const [config, setConfig] = useState<GameConfig>({
    operations: ["addition", "subtraction", "multiplication"],
    totalQuestions: 10,
  });

  const [phase, setPhase] = useState<GamePhase>("start");
  const [currentQuestion, setCurrentQuestion] = useState<
    Omit<QuestionRecord, "userAnswer" | "isCorrect" | "elapsedMs"> | null
  >(null);
  const [currentInput, setCurrentInput] = useState<string>("");
  const [records, setRecords] = useState<QuestionRecord[]>([]);
  const [lastRecord, setLastRecord] = useState<QuestionRecord | null>(null);
  const [questionStartTime, setQuestionStartTime] = useState<number>(0);
  const [totalStartTime, setTotalStartTime] = useState<number>(0);
  const [currentElapsed, setCurrentElapsed] = useState<number>(0);
  const [totalElapsed, setTotalElapsed] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Timer tick reference
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Accumulated elapsed times before a pause (needed to resume correctly)
  const pausedCurrentElapsedRef = useRef<number>(0);
  const pausedTotalElapsedRef = useRef<number>(0);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(
    (questionStart: number, totalStart: number) => {
      stopTimer();
      timerRef.current = setInterval(() => {
        const now = Date.now();
        setCurrentElapsed(now - questionStart);
        setTotalElapsed(now - totalStart);
      }, 50);
    },
    [stopTimer]
  );

  // Pause the timer (saves current elapsed values for resume)
  const pause = useCallback(() => {
    if (isPaused) return;
    stopTimer();
    setIsPaused(true);
    // snapshot current elapsed values for resume calculation
    pausedCurrentElapsedRef.current = Date.now(); // store "paused at" wall clock
    pausedTotalElapsedRef.current = Date.now();
  }, [isPaused, stopTimer]);

  // Resume the timer by adjusting start times to account for paused duration
  const resume = useCallback(
    (questionStartTime: number, totalStartTime: number, currentElapsed: number, totalElapsed: number) => {
      if (!isPaused) return;
      const now = Date.now();
      // Recalculate virtual start times so elapsed values continue from where they left off
      const newQuestionStart = now - currentElapsed;
      const newTotalStart = now - totalElapsed;
      setIsPaused(false);
      startTimer(newQuestionStart, newTotalStart);
      // Update state-held start times so submitAnswer uses correct elapsed
      return { newQuestionStart, newTotalStart };
    },
    [isPaused, startTimer]
  );

  // Start the game
  const startGame = useCallback(() => {
    const now = Date.now();
    const ops =
      config.operations.length > 0 ? config.operations : ["addition" as Operation];
    const q = generateQuestion(1, ops);
    setRecords([]);
    setLastRecord(null);
    setCurrentQuestion(q);
    setCurrentInput("");
    setQuestionStartTime(now);
    setTotalStartTime(now);
    setCurrentElapsed(0);
    setTotalElapsed(0);
    setIsPaused(false);
    setPhase("question");
    startTimer(now, now);
  }, [config, startTimer]);

  // Submit an answer
  const submitAnswer = useCallback(
    (inputStr: string) => {
      if (!currentQuestion || phase !== "question" || isPaused) return;

      stopTimer();

      const now = Date.now();
      const elapsed = now - questionStartTime;
      const parsed = parseInt(inputStr, 10);
      const userAnswer = isNaN(parsed) ? null : parsed;
      const isCorrect =
        userAnswer !== null && userAnswer === currentQuestion.correctAnswer;

      const record: QuestionRecord = {
        ...currentQuestion,
        userAnswer,
        isCorrect,
        elapsedMs: elapsed,
      };

      const newRecords = [...records, record];
      setRecords(newRecords);
      setLastRecord(record);
      setTotalElapsed(now - totalStartTime);
      setCurrentElapsed(elapsed);

      // Always show answer overlay first, then transition to result from nextQuestion()
      setPhase("answer");
    },
    [
      currentQuestion,
      phase,
      isPaused,
      questionStartTime,
      totalStartTime,
      records,
      stopTimer,
    ]
  );

  // Advance to next question (or go to result if all questions done)
  const nextQuestion = useCallback(() => {
    if (phase !== "answer") return;
    // If all questions have been answered, go to result
    if (records.length >= config.totalQuestions) {
      setPhase("result");
      return;
    }
    const now = Date.now();
    const ops =
      config.operations.length > 0 ? config.operations : ["addition" as Operation];
    const q = generateQuestion(records.length + 1, ops);
    setCurrentQuestion(q);
    setCurrentInput("");
    setQuestionStartTime(now);
    setCurrentElapsed(0);
    setIsPaused(false);
    setPhase("question");
    startTimer(now, totalStartTime);
  }, [phase, config.operations, config.totalQuestions, records.length, totalStartTime, startTimer]);

  // Abort current game: stop timer and jump directly to result screen
  const abort = useCallback(() => {
    if (phase !== "question") return;
    stopTimer();
    const now = Date.now();
    setTotalElapsed(now - totalStartTime);
    setIsPaused(false);
    setPhase("result");
  }, [phase, totalStartTime, stopTimer]);

  // Reset to start screen
  const retry = useCallback(() => {
    stopTimer();
    setPhase("start");
    setCurrentQuestion(null);
    setCurrentInput("");
    setRecords([]);
    setLastRecord(null);
    setCurrentElapsed(0);
    setTotalElapsed(0);
    setIsPaused(false);
  }, [stopTimer]);

  // Toggle pause/resume
  const togglePause = useCallback(() => {
    if (phase !== "question") return;
    if (isPaused) {
      // Resume: shift start times so the timer continues from current elapsed
      const now = Date.now();
      const newQuestionStart = now - currentElapsed;
      const newTotalStart = now - totalElapsed;
      setQuestionStartTime(newQuestionStart);
      setTotalStartTime(newTotalStart);
      setIsPaused(false);
      startTimer(newQuestionStart, newTotalStart);
    } else {
      stopTimer();
      setIsPaused(true);
    }
  }, [phase, isPaused, currentElapsed, totalElapsed, startTimer, stopTimer]);

  // Append a digit to current input (from numpad)
  const appendDigit = useCallback((digit: string) => {
    if (isPaused) return;
    setCurrentInput((prev) => {
      // Prevent leading zeros and limit to reasonable length
      if (prev === "0") return digit;
      if (prev.length >= 6) return prev;
      return prev + digit;
    });
  }, [isPaused]);

  // Handle minus sign (for subtraction results that could be negative)
  const toggleMinus = useCallback(() => {
    if (isPaused) return;
    setCurrentInput((prev) => {
      if (prev.startsWith("-")) return prev.slice(1);
      return "-" + prev;
    });
  }, [isPaused]);

  // Clear input
  const clearInput = useCallback(() => {
    if (isPaused) return;
    setCurrentInput("");
  }, [isPaused]);

  // Update config
  const updateConfig = useCallback((partial: Partial<GameConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  }, []);

  // suppress unused warning
  void pause;
  void resume;

  return {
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
  };
}
