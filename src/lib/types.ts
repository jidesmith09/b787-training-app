export interface ChapterContent {
  ata: string;
  title: string;
  pages: number;
  category: string;
  summary: string;
  keyPoints: KeyPoint[];
  images: ChapterImage[];
  flashcards: Flashcard[];
  questions: Question[];
  troubleshooting: TroubleshootingFlow;
  limitations: Limitation[];
}

export interface KeyPoint {
  title: string;
  content: string;
}

export interface ChapterImage {
  filename: string;
  caption: string;
  pageNumber: number;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint?: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface Question {
  id: string;
  type: "multiple_choice" | "true_false" | "fill_blank";
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
  realWorldExample?: string;
}

export interface TroubleshootingFlow {
  title: string;
  scenarios: TroubleshootingScenario[];
}

export interface TroubleshootingScenario {
  symptom: string;
  eicasMessage?: string;
  steps: TroubleshootingStep[];
}

export interface TroubleshootingStep {
  action: string;
  expected: string;
  nextIfNormal?: number;
  nextIfAbnormal?: number;
  reference?: string;
}

export interface Limitation {
  parameter: string;
  value: string;
  condition?: string;
  unit: string;
}

export interface UserProgress {
  chapterProgress: Record<string, ChapterProgress>;
  flashcards: Record<string, FlashcardProgress>;
  quizScores: QuizAttempt[];
  lastStudied: string | null;
}

export interface ChapterProgress {
  ata: string;
  viewed: boolean;
  flashcardsReviewed: number;
  quizCompleted: boolean;
  bestScore: number;
  lastAttempted: string | null;
}

export interface FlashcardProgress {
  cardId: string;
  box: number;
  nextReview: string;
  timesCorrect: number;
  timesWrong: number;
}

export interface QuizAttempt {
  date: string;
  ata: string;
  score: number;
  total: number;
  percentage: number;
  timeTaken: number;
}
