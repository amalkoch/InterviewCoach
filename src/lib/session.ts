/**
 * Client-side screen routing types. The data shapes live in `./types.ts`
 * so they can be shared between the API routes and the UI.
 */

export type Screen = "landing" | "setup" | "interview" | "feedback";

export type {
  SessionConfig,
  ExperienceLevel,
  InterviewMode,
  AnswerScores,
  Evaluation,
  Advice,
  FeedbackReport,
} from "./types";
