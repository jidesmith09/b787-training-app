"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Wrench,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Search,
  PlayCircle,
  ArrowLeft,
  RotateCcw,
} from "lucide-react";
import { TroubleshootingScenario, ChapterContent } from "@/lib/types";

interface ScenarioWithAta extends TroubleshootingScenario {
  ata: string;
  ataTitle: string;
}

export default function TroubleshootingPage() {
  const [scenarios, setScenarios] = useState<ScenarioWithAta[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeScenario, setActiveScenario] = useState<number | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [stepResult, setStepResult] = useState<"normal" | "abnormal" | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  useEffect(() => {
    async function loadScenarios() {
      const allScenarios: ScenarioWithAta[] = [];
      const atas = [
        { a: "21", t: "Air Conditioning" },
        { a: "24", t: "Electrical Power" },
        { a: "27", t: "Flight Controls" },
        { a: "28", t: "Fuel" },
        { a: "29", t: "Hydraulic Power" },
        { a: "32", t: "Landing Gear" },
      ];
      for (const { a, t } of atas) {
        try {
          const mod = await import(`@/content/chapters/${a.replace("-", "_")}.json`);
          const content = mod.default as ChapterContent;
          if (content.troubleshooting?.scenarios) {
            allScenarios.push(
              ...content.troubleshooting.scenarios.map((s) => ({
                ...s,
                ata: a,
                ataTitle: t,
              }))
            );
          }
        } catch {}
      }
      setScenarios(allScenarios);
      setLoading(false);
    }
    loadScenarios();
  }, []);

  function startScenario(index: number) {
    setActiveScenario(index);
    setCurrentStep(0);
    setStepResult(null);
    setCompletedSteps(new Set());
  }

  function handleNext(expectedOutcome: "normal" | "abnormal") {
    setStepResult(expectedOutcome);
    setCompletedSteps((prev) => new Set(prev).add(currentStep));
    setTimeout(() => {
      const scenario = scenarios[activeScenario!];
      if (currentStep + 1 < scenario.steps.length) {
        setCurrentStep((s) => s + 1);
        setStepResult(null);
      }
    }, 300);
  }

  function resetScenario() {
    setCurrentStep(0);
    setStepResult(null);
    setCompletedSteps(new Set());
  }

  const filtered = scenarios.filter(
    (s) =>
      !search ||
      s.symptom.toLowerCase().includes(search.toLowerCase()) ||
      s.ataTitle.toLowerCase().includes(search.toLowerCase()) ||
      (s.eicasMessage && s.eicasMessage.toLowerCase().includes(search.toLowerCase()))
  );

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
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-[#5A6070] hover:text-[#E8ECF1] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            HOME
          </Link>
          <span className="text-xs font-bold uppercase tracking-[2px] text-[#F5A623]">
            TROUBLESHOOTING SIMULATOR
          </span>
          <div className="w-20" />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-extrabold text-[#E8ECF1] mb-2">
            Troubleshooting Simulator
          </h1>
          <p className="text-[#5A6070] mb-8">
            Practice diagnosing system faults using realistic EICAS messages and
            maintenance procedures.
          </p>
        </motion.div>

        {/* Search */}
        {!activeScenario && activeScenario !== 0 && (
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5A6070]" />
            <input
              type="text"
              placeholder="Search by symptom, EICAS message, or system..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#1A1D28] border border-[#0033A0]/20 rounded-xl pl-12 pr-4 py-3 text-sm text-[#E8ECF1] placeholder:text-[#5A6070] focus:outline-none focus:border-[#0033A0]/50 transition-colors"
            />
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <Wrench className="w-16 h-16 text-[#5A6070] mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#E8ECF1] mb-2">
              {search ? "No Matches" : "No Scenarios Yet"}
            </h2>
            <p className="text-[#5A6070] max-w-md mx-auto">
              {search
                ? "Try a different search term."
                : "Troubleshooting scenarios are generated alongside chapter content. As more ATA chapters are processed, interactive diagnostic scenarios will appear here."}
            </p>
          </div>
        ) : activeScenario !== null && activeScenario !== undefined ? (
          <motion.div
            key={activeScenario}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  setActiveScenario(null);
                  setStepResult(null);
                }}
                className="flex items-center gap-1.5 text-xs text-[#5A6070] hover:text-[#E8ECF1] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                ALL SCENARIOS
              </button>
              <button
                onClick={resetScenario}
                className="flex items-center gap-1.5 text-xs text-[#F5A623] hover:text-[#F5A623]/80 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                RESTART
              </button>
            </div>

            {/* Scenario header */}
            <div className="glass-panel rounded-xl p-6 border-l-4 border-[#F5A623]">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#F5A623]/10 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-[#F5A623]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0033A0]">
                    ATA {filtered[activeScenario].ata} — {filtered[activeScenario].ataTitle}
                  </span>
                  <h3 className="text-lg font-bold text-[#E8ECF1] mt-1">
                    {filtered[activeScenario].symptom}
                  </h3>
                  {filtered[activeScenario].eicasMessage && (
                    <code className="inline-block mt-2 text-sm bg-[#1A1D28] text-[#F5A623] px-3 py-1 rounded font-mono">
                      EICAS: {filtered[activeScenario].eicasMessage}
                    </code>
                  )}
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="flex items-center gap-2 text-xs text-[#5A6070]">
              <span>Step {currentStep + 1} of {filtered[activeScenario].steps.length}</span>
              <div className="flex-1 h-1.5 bg-[#1A1D28] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0033A0] rounded-full transition-all duration-300"
                  style={{
                    width: `${((currentStep + 1) / filtered[activeScenario].steps.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Current step */}
            {currentStep < filtered[activeScenario].steps.length && (
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-panel rounded-xl p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#0033A0]/20 border border-[#0033A0]/40 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-[#0033A0]">
                      {currentStep + 1}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-base font-semibold text-[#E8ECF1] mb-1">
                      {filtered[activeScenario].steps[currentStep].action}
                    </p>
                    <p className="text-sm text-[#5A6070]">
                      Expected: {filtered[activeScenario].steps[currentStep].expected}
                    </p>
                    {filtered[activeScenario].steps[currentStep].reference && (
                      <p className="text-xs text-[#0033A0] mt-1 font-mono">
                        REF: {filtered[activeScenario].steps[currentStep].reference}
                      </p>
                    )}
                  </div>
                </div>

                {!stepResult ? (
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => handleNext("normal")}
                      className="flex-1 p-3 rounded-lg border border-[#00A86B]/30 bg-[#00A86B]/5 text-[#00A86B] text-sm font-semibold hover:bg-[#00A86B]/10 transition-all"
                    >
                      <CheckCircle className="w-4 h-4 inline mr-1.5" />
                      RESULT NORMAL
                    </button>
                    <button
                      onClick={() => handleNext("abnormal")}
                      className="flex-1 p-3 rounded-lg border border-[#E53935]/30 bg-[#E53935]/5 text-[#E53935] text-sm font-semibold hover:bg-[#E53935]/10 transition-all"
                    >
                      <AlertCircle className="w-4 h-4 inline mr-1.5" />
                      RESULT ABNORMAL
                    </button>
                  </div>
                ) : (
                  <div
                    className={`mt-4 p-3 rounded-lg ${
                      stepResult === "normal"
                        ? "bg-[#00A86B]/10 border border-[#00A86B]/20"
                        : "bg-[#E53935]/10 border border-[#E53935]/20"
                    }`}
                  >
                    <p className="text-sm font-semibold flex items-center gap-1.5">
                      {stepResult === "normal" ? (
                        <CheckCircle className="w-4 h-4 text-[#00A86B]" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-[#E53935]" />
                      )}
                      <span className={stepResult === "normal" ? "text-[#00A86B]" : "text-[#E53935]"}>
                        {stepResult === "normal" ? "Normal Result" : "Abnormal Finding"}
                      </span>
                    </p>
                    {currentStep + 1 >= filtered[activeScenario].steps.length ? (
                      <p className="text-xs text-[#5A6070] mt-1">
                        Troubleshooting sequence complete. Review the steps above.
                      </p>
                    ) : (
                      <button
                        onClick={() => {
                          setCurrentStep((s) => s + 1);
                          setStepResult(null);
                        }}
                        className="btn-boeing mt-2 text-xs"
                      >
                        NEXT STEP
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* Completed steps history */}
            {completedSteps.size > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A6070]">
                  Completed Steps
                </h4>
                {filtered[activeScenario].steps.map(
                  (step, i) =>
                    completedSteps.has(i) && (
                      <div
                        key={i}
                        className="glass-panel rounded-lg p-3 opacity-60 text-sm flex items-center gap-3"
                      >
                        <CheckCircle className="w-3.5 h-3.5 text-[#00A86B] flex-shrink-0" />
                        <span className="text-[#E8ECF1]">{step.action}</span>
                      </div>
                    )
                )}
              </div>
            )}
          </motion.div>
        ) : (
          <div className="grid gap-3">
            {filtered.map((s, i) => (
              <motion.button
                key={`${s.ata}-${i}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => startScenario(scenarios.indexOf(s))}
                className="glass-panel rounded-xl p-5 text-left transition-all hover:border-[#0033A0]/50 hover:scale-[1.01] group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#F5A623]/10 flex items-center justify-center flex-shrink-0">
                    <PlayCircle className="w-5 h-5 text-[#F5A623]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#E8ECF1] group-hover:text-[#0033A0] transition-colors">
                      {s.symptom}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0033A0] bg-[#0033A0]/10 px-1.5 py-0.5 rounded">
                        ATA {s.ata}
                      </span>
                      {s.eicasMessage && (
                        <code className="text-xs bg-[#1A1D28] text-[#F5A623] px-2 py-0.5 rounded font-mono">
                          {s.eicasMessage}
                        </code>
                      )}
                      <span className="text-xs text-[#5A6070]">
                        {s.steps.length} steps
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#5A6070] group-hover:text-[#0033A0] group-hover:translate-x-0.5 transition-all ml-auto flex-shrink-0" />
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
