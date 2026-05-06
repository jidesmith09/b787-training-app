"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Brain,
  Clock,
  CheckCircle,
  AlertCircle,
  Trophy,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Question } from "@/lib/types";

export default function ExamPage() {
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(30 * 60); // 30 min
  const [examComplete, setExamComplete] = useState(false);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const questions = useMemo(() => {
    return allQuestions.slice(0, 50);
  }, [allQuestions]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (started && !examComplete && timeRemaining > 0) {
      timer = setInterval(() => {
        setTimeRemaining((t) => {
          if (t <= 1) {
            setExamComplete(true);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [started, examComplete, timeRemaining]);

  useEffect(() => {
    async function loadQuestions() {
      const allQs: Question[] = [];
      const atas = ["21","22","23","24","25","26","27","28","29","30","31","32","33","34","35","38","42","44","45","46","47","49","50","51","52","53","54","55","56","57","G70","G71","G72","G73","G74","G75","G76","G77","G78","G79","G80"];
      for (const ata of atas) {
        try {
          const mod = await import(
            `@/content/chapters/${ata.replace("-", "_")}.json`
          );
          const content = mod.default;
          if (content.questions) {
            allQs.push(
              ...content.questions.map((q: Question) => ({
                ...q,
                id: `${ata}_${q.id}`,
              }))
            );
          }
        } catch {}
      }
      setAllQuestions(allQs);
      setLoading(false);
    }
    loadQuestions();
  }, []);

  const currentQuestion = questions[currentQ];

  function handleAnswer(answer: string) {
    setSelectedAnswer(answer);
    setShowExplanation(true);
    if (answer === currentQuestion.correctAnswer) {
      setScore((s) => s + 1);
    }
  }

  function nextQuestion() {
    if (currentQ + 1 < questions.length) {
      setCurrentQ(currentQ + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setExamComplete(true);
    }
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const percentage = questions.length > 0
    ? Math.round((score / questions.length) * 100)
    : 0;

  const getGrade = (pct: number) => {
    if (pct >= 90) return { label: "OUTSTANDING", color: "text-[#00A86B]" };
    if (pct >= 80) return { label: "PASS", color: "text-[#00A86B]" };
    if (pct >= 70) return { label: "MARGINAL PASS", color: "text-[#F5A623]" };
    return { label: "NEEDS REVIEW", color: "text-[#E53935]" };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-[#0033A0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0E17]">
      <div className="border-b border-[#0033A0]/20 bg-[#0A0E17]/95 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-[#5A6070] hover:text-[#E8ECF1] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            HOME
          </Link>
          <div className="flex items-center gap-3">
            {started && !examComplete && (
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-[#F5A623]" />
                <span
                  className={cn(
                    "font-mono font-bold",
                    timeRemaining < 300 ? "text-[#E53935]" : "text-[#E8ECF1]"
                  )}
                >
                  {formatTime(timeRemaining)}
                </span>
              </div>
            )}
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#F5A623]">
              EXAM SIMULATOR
            </span>
          </div>
          <div className="w-20" />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {!started ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <Brain className="w-20 h-20 text-[#0033A0] mx-auto mb-6" />
            <h1 className="text-3xl font-extrabold text-[#E8ECF1] mb-4">
              B787 Type Rating Exam
            </h1>
            <p className="text-[#5A6070] max-w-md mx-auto mb-2">
              50 questions covering all ATA chapters
            </p>
            <div className="flex justify-center gap-8 my-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-[#E8ECF1]">50</div>
                <div className="text-xs text-[#5A6070] uppercae tracking-wider">
                  Questions
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[#E8ECF1]">30:00</div>
                <div className="text-xs text-[#5A6070] uppercae tracking-wider">
                  Time Limit
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[#E8ECF1]">80%</div>
                <div className="text-xs text-[#5A6070] uppercae tracking-wider">
                  Pass Mark
                </div>
              </div>
            </div>
            <p className="text-xs text-[#5A6070] mb-8 max-w-md mx-auto">
              Questions pulled from {allQuestions.length > 0 ? allQuestions.length : "multiple"} available.
              More chapters will be added as content is processed.
            </p>
            <button
              onClick={() => setStarted(true)}
              className="btn-boeing"
              disabled={allQuestions.length === 0}
            >
              BEGIN EXAM
            </button>
            {allQuestions.length === 0 && (
              <p className="text-xs text-[#F5A623] mt-3">
                No questions available yet. Content is being processed.
              </p>
            )}
          </motion.div>
        ) : examComplete ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <Trophy className="w-16 h-16 text-[#F5A623] mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-[#E8ECF1] mb-1">
              Exam Complete
            </h2>
            <p className={`text-lg font-bold mb-2 ${getGrade(percentage).color}`}>
              {getGrade(percentage).label}
            </p>
            <div className="w-32 h-32 rounded-full border-4 border-[#0033A0] flex items-center justify-center mx-auto my-6">
              <span className="text-3xl font-bold text-[#E8ECF1]">
                {percentage}%
              </span>
            </div>
            <div className="flex justify-center gap-8 mb-8">
              <div className="text-center">
                <div className="text-lg font-bold text-[#00A86B]">{score}</div>
                <div className="text-xs text-[#5A6070]">CORRECT</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-[#E53935]">
                  {questions.length - score}
                </div>
                <div className="text-xs text-[#5A6070]">INCORRECT</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-[#E8ECF1]">
                  {formatTime(30 * 60 - timeRemaining)}
                </div>
                <div className="text-xs text-[#5A6070]">TIME USED</div>
              </div>
            </div>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => {
                  setStarted(false);
                  setExamComplete(false);
                  setCurrentQ(0);
                  setScore(0);
                  setSelectedAnswer(null);
                  setShowExplanation(false);
                  setTimeRemaining(30 * 60);
                }}
                className="btn-boeing"
              >
                NEW EXAM
              </button>
              <Link href="/" className="btn-ghost no-underline">
                HOME
              </Link>
            </div>
          </motion.div>
        ) : questions.length === 0 ? (
          <div className="text-center py-20">
            <Target className="w-12 h-12 text-[#5A6070] mx-auto mb-4" />
            <p className="text-[#5A6070]">No questions available yet.</p>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-[#5A6070] uppercase tracking-wider">
                  Question {currentQ + 1} of {questions.length}
                </span>
                <span className="text-xs text-[#5A6070]">
                  Score: {score}
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#1A1D28] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0033A0] rounded-full transition-all"
                  style={{
                    width: `${((currentQ + 1) / questions.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="glass-panel rounded-xl p-8">
              <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#0033A0] mb-3 block">
                {currentQuestion.type === "multiple_choice"
                  ? "MULTIPLE CHOICE"
                  : currentQuestion.type === "true_false"
                  ? "TRUE / FALSE"
                  : "FILL IN THE BLANK"}
              </span>
              <p className="text-lg font-semibold text-[#E8ECF1] mb-6">
                {currentQuestion.question}
              </p>

              {currentQuestion.type === "multiple_choice" && (
                <div className="space-y-3">
                  {currentQuestion.options?.map((opt) => {
                    const isSelected = selectedAnswer === opt;
                    const isCorrect =
                      showExplanation &&
                      opt === currentQuestion.correctAnswer;
                    const isWrong =
                      isSelected &&
                      showExplanation &&
                      opt !== currentQuestion.correctAnswer;

                    return (
                      <button
                        key={opt}
                        onClick={() => !showExplanation && handleAnswer(opt)}
                        disabled={showExplanation}
                        className={cn(
                          "w-full text-left p-4 rounded-lg border transition-all text-sm",
                          isSelected && !showExplanation
                            ? "border-[#0033A0] bg-[#0033A0]/10 text-[#E8ECF1]"
                            : isCorrect
                            ? "border-[#00A86B] bg-[#00A86B]/10 text-[#00A86B]"
                            : isWrong
                            ? "border-[#E53935] bg-[#E53935]/10 text-[#E53935]"
                            : "border-[#1A1D28] bg-[#1A1D28]/50 text-[#5A6070] hover:border-[#0033A0]/30"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0",
                              isSelected && !showExplanation
                                ? "border-[#0033A0]"
                                : isCorrect
                                ? "border-[#00A86B] bg-[#00A86B]"
                                : isWrong
                                ? "border-[#E53935] bg-[#E53935]"
                                : "border-[#5A6070]"
                            )}
                          >
                            {isCorrect && (
                              <CheckCircle className="w-3 h-3 text-white" />
                            )}
                            {isWrong && (
                              <AlertCircle className="w-3 h-3 text-white" />
                            )}
                          </div>
                          {opt}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {showExplanation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-6 p-4 rounded-lg bg-[#1A1D28] border border-[#0033A0]/20"
                >
                  <div className="flex items-start gap-2 mb-2">
                    {selectedAnswer === currentQuestion.correctAnswer ? (
                      <CheckCircle className="w-5 h-5 text-[#00A86B] mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-[#E53935] mt-0.5" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#E8ECF1]">
                        {selectedAnswer === currentQuestion.correctAnswer
                          ? "Correct!"
                          : "Incorrect"}
                      </p>
                      <p className="text-sm text-[#5A6070] mt-1">
                        {currentQuestion.explanation}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {showExplanation && (
                <button onClick={nextQuestion} className="btn-boeing mt-4 w-full">
                  {currentQ + 1 < questions.length
                    ? "NEXT QUESTION"
                    : "FINISH EXAM"}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
