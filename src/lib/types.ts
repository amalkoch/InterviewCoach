/**
 * Shared types used by the agent API routes and the client.
 * Keep this file framework-free so it can be imported on both sides.
 */

export type ExperienceLevel = "intern" | "junior" | "mid" | "senior" | "staff";
export type InterviewMode = "behavioral" | "technical" | "mixed";

export interface SessionConfig {
  role: string;
  level: ExperienceLevel;
  mode: InterviewMode;
}

/** Score dimensions for a single answer (1–10 each). */
export interface AnswerScores {
  clarity: number;
  structure: number;
  relevance: number;
  impact: number;
}

/** Output of the Answer Evaluator agent. */
export interface Evaluation {
  scores: AnswerScores;
  /** Short rationales the evaluator wrote while reasoning (CoT, not shown to user). */
  reasoning: string;
}

/** Output of the Career Advisor agent. */
export interface Advice {
  strengths: string[];
  improvements: string[];
  studyPlan: string[];
}

/** Final report shown on the feedback screen. */
export interface FeedbackReport {
  overall: number; // 0–100
  question: string;
  answer: string;
  scores: AnswerScores;
  strengths: string[];
  improvements: string[];
  studyPlan: string[];
  /** One- to two-sentence closing line from the synthesizer. */
  closingNote: string;
}
