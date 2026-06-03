// Game operation types
export type Operation = "addition" | "subtraction" | "multiplication";

// A single question record
export interface QuestionRecord {
  id: number;
  num1: number;
  num2: number;
  operation: Operation;
  correctAnswer: number;
  userAnswer: number | null;
  isCorrect: boolean | null;
  elapsedMs: number; // time taken for this question in ms
}

// Overall game configuration
export interface GameConfig {
  operations: Operation[];
  totalQuestions: number;
}

// Game phases
export type GamePhase =
  | "start"    // start screen (config + start button)
  | "question" // active question
  | "answer"   // showing correct/incorrect result
  | "result";  // final result screen
