"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  BookOpen,
  Layers,
  Brain,
  Wrench,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Image,
  Zap,
  X,
  Maximize2,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Eye,
  ListTree,
  Clock,
  ScrollText,
  Hash,
  Shield,
  Cpu,
  Gauge,
  Thermometer,
  Droplets,
  Flame,
  Wind,
  Lightbulb,
  Info,
  PanelRight,
  PanelLeft,
} from "lucide-react";
import { cn, getAtaLabel } from "@/lib/utils";
import { ChapterContent } from "@/lib/types";
import ReactFlowSystemDiagram from "@/components/systems/ReactFlowDiagram";

function parseSummaryHTML(html: string) {
  const sections: { id: string; title: string; content: string; icon: string }[] = [];
  const h3Regex = /<h3>(.*?)<\/h3>/g;
  const splits: { index: number; title: string }[] = [];
  let match;
  while ((match = h3Regex.exec(html)) !== null) {
    splits.push({ index: match.index, title: match[1].replace(/<[^>]*>/g, "").trim() });
  }
  if (splits.length === 0) {
    return [{ id: "overview", title: "Overview", content: html, icon: "book" }];
  }
  for (let i = 0; i < splits.length; i++) {
    const start = splits[i].index;
    const end = i + 1 < splits.length ? splits[i + 1].index : html.length;
    const raw = html.slice(start, end);
    const clean = raw.replace(h3Regex, "").trim();
    const id = `sec-${i}`;
    const icon = getIconForSection(splits[i].title.toLowerCase());
    sections.push({ id, title: splits[i].title, content: clean, icon });
  }
  return sections;
}

function getIconForSection(title: string): string {
  if (title.includes("overview") || title.includes("purpose")) return "book";
  if (title.includes("component") || title.includes("part")) return "cpu";
  if (title.includes("operation") || title.includes("sequence") || title.includes("normal")) return "gauge";
  if (title.includes("spec") || title.includes("param")) return "hash";
  if (title.includes("limit") || title.includes("safety") || title.includes("caution")) return "shield";
  if (title.includes("interaction") || title.includes("interface")) return "layers";
  if (title.includes("electric") || title.includes("power")) return "zap";
  if (title.includes("fuel")) return "droplets";
  if (title.includes("air") || title.includes("pneumatic") || title.includes("conditioning")) return "wind";
  if (title.includes("hydraulic")) return "droplets";
  if (title.includes("fire") || title.includes("protect")) return "flame";
  if (title.includes("control") || title.includes("flight")) return "wrench";
  if (title.includes("temperature") || title.includes("thermal")) return "thermometer";
  if (title.includes("maintenance") || title.includes("test")) return "wrench";
  return "info";
}

function SectionIcon({ name, className }: { name: string; className?: string }) {
  const cls = className || "w-5 h-5";
  const map: Record<string, React.ReactNode> = {
    book: <BookOpen className={cls} />,
    cpu: <Cpu className={cls} />,
    gauge: <Gauge className={cls} />,
    hash: <Hash className={cls} />,
    shield: <Shield className={cls} />,
    layers: <Layers className={cls} />,
    zap: <Zap className={cls} />,
    droplets: <Droplets className={cls} />,
    wind: <Wind className={cls} />,
    flame: <Flame className={cls} />,
    wrench: <Wrench className={cls} />,
    thermometer: <Thermometer className={cls} />,
    info: <Info className={cls} />,
  };
  return <>{map[name] || map.info}</>;
}

export default function ChapterPage() {
  const params = useParams();
  const ata = params.ata as string;
  const [content, setContent] = useState<ChapterContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "summary" | "flashcards" | "quiz" | "troubleshooting" | "images"
  >("summary");

  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);

  const [currentCard, setCurrentCard] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardRatings, setCardRatings] = useState<Record<number, "easy" | "hard">>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeSection, setActiveSection] = useState<string>("");
  const [tocOpen, setTocOpen] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const summarySections = useMemo(() => {
    if (!content?.summary) return [];
    return parseSummaryHTML(content.summary);
  }, [content]);

  const readingTime = useMemo(() => {
    if (!content?.summary) return 0;
    const words = content.summary.replace(/<[^>]*>/g, "").split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
  }, [content]);

  useEffect(() => {
    const handleScroll = () => {
      const offsets = summarySections
        .map((s) => {
          const el = sectionRefs.current[s.id];
          return el ? { id: s.id, top: el.getBoundingClientRect().top } : null;
        })
        .filter(Boolean) as { id: string; top: number }[];
      const active = offsets.find((o) => o.top > -50) || offsets[offsets.length - 1];
      if (active) setActiveSection(active.id);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [summarySections]);

  const scrollToSection = useCallback(
    (id: string) => {
      const el = sectionRefs.current[id];
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveSection(id);
        setTocOpen(false);
      }
    },
    []
  );

  useEffect(() => {
    async function load() {
      try {
        const mod = await import(`@/content/chapters/${ata.replace("-", "_")}.json`);
        setContent(mod.default as ChapterContent);
      } catch {
        setContent(null);
      }
      setLoading(false);
    }
    load();
  }, [ata]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#0033A0] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#5A6070] text-sm">
            {content ? "Loading content..." : "Chapter not yet available"}
          </p>
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex items-center justify-center">
        <div className="text-center glass-panel p-12 rounded-xl">
          <BookOpen className="w-16 h-16 text-[#5A6070] mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#E8ECF1] mb-2">
            Chapter Not Yet Available
          </h2>
          <p className="text-[#5A6070] mb-6 max-w-md">
            ATA {ata} - {getAtaLabel(ata)} is still being processed.
            Check back soon for the full interactive content.
          </p>
          <Link
            href="/"
            className="btn-boeing inline-flex items-center gap-2 no-underline"
          >
            <ChevronLeft className="w-4 h-4" />
            BACK TO CHAPTERS
          </Link>
        </div>
      </div>
    );
  }

  const questions = content.questions || [];
  const flashcards = content.flashcards || [];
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
      setQuizComplete(true);
    }
  }

  function resetQuiz() {
    setCurrentQ(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setQuizComplete(false);
  }

  const tabs = [
    { id: "summary" as const, label: "Summary", icon: BookOpen },
    { id: "images" as const, label: "Images", icon: Image },
    { id: "flashcards" as const, label: "Flashcards", icon: Layers },
    { id: "quiz" as const, label: "Quiz", icon: Brain },
    { id: "troubleshooting" as const, label: "Troubleshooting", icon: Wrench },
  ];

  return (
    <div className="min-h-screen bg-[#0A0E17]">
      {/* Top nav */}
      <div className="border-b border-[#0033A0]/20 bg-[#0A0E17]/95 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-[#5A6070] hover:text-[#E8ECF1] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">CHAPTERS</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border text-[#0033A0] border-[#0033A0]/30 bg-[#0033A0]/10">
              ATA {content.ata}
            </span>
            <span className="text-sm font-semibold text-[#E8ECF1]">
              {content.title}
            </span>
          </div>
          <div className="w-20" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Chapter header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[#F5A623]">
            {content.category} | {content.pages} pages
          </span>
          <h1 className="text-3xl font-extrabold text-[#E8ECF1] mt-1">
            {content.title}
          </h1>
        </motion.div>

        {/* Tab bar */}
        <div className="flex gap-1 mb-8 border-b border-[#0033A0]/20">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px",
                activeTab === tab.id
                  ? "border-[#0033A0] text-[#0033A0]"
                  : "border-transparent text-[#5A6070] hover:text-[#E8ECF1]"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* === SUMMARY TAB === */}
          {activeTab === "summary" && (
            <div className="lg:flex lg:gap-8">
              {/* Desktop TOC Sidebar */}
              <aside className="hidden lg:block w-56 flex-shrink-0">
                <div className="sticky top-20 glass-panel rounded-xl p-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-[2px] text-[#5A6070] mb-3 flex items-center gap-2">
                    <ListTree className="w-3.5 h-3.5" />
                    ON THIS PAGE
                  </h4>
                  <div className="flex items-center gap-2 mb-3 text-xs text-[#5A6070]">
                    <Clock className="w-3 h-3" />
                    <span>{readingTime} min read</span>
                    <span className="text-[#5A6070]/50">|</span>
                    <span>{summarySections.length} sections</span>
                  </div>
                  <nav className="space-y-0.5">
                    {summarySections.map((section) => (
                      <button
                        key={section.id}
                        onClick={() => scrollToSection(section.id)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-xs transition-all flex items-center gap-2",
                          activeSection === section.id
                            ? "bg-[#0033A0]/10 text-[#0033A0] font-semibold border-l-2 border-[#0033A0]"
                            : "text-[#5A6070] hover:text-[#E8ECF1] hover:bg-[#1A1D28]"
                        )}
                      >
                        <SectionIcon name={section.icon} className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="line-clamp-1">{section.title}</span>
                      </button>
                    ))}
                  </nav>
                </div>
              </aside>

              {/* Main content */}
              <div className="flex-1 min-w-0 space-y-8">
                {/* Mobile TOC toggle */}
                <div className="lg:hidden">
                  <button
                    onClick={() => setTocOpen(!tocOpen)}
                    className="glass-panel rounded-xl px-4 py-3 w-full flex items-center justify-between text-sm text-[#E8ECF1]"
                  >
                    <span className="flex items-center gap-2">
                      <ListTree className="w-4 h-4 text-[#0033A0]" />
                      {tocOpen ? "Hide" : "Show"} Section Navigation
                      <span className="text-xs text-[#5A6070]">({summarySections.length} sections)</span>
                    </span>
                    <span className={cn("text-[#5A6070] transition-transform", tocOpen && "rotate-180")}>
                      ▼
                    </span>
                  </button>
                  {tocOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="glass-panel rounded-xl mt-2 p-4 space-y-1"
                    >
                      <div className="flex items-center gap-2 mb-2 text-xs text-[#5A6070]">
                        <Clock className="w-3 h-3" />
                        <span>{readingTime} min read</span>
                      </div>
                      {summarySections.map((section) => (
                        <button
                          key={section.id}
                          onClick={() => scrollToSection(section.id)}
                          className={cn(
                            "w-full text-left px-3 py-2 rounded-lg text-xs transition-all flex items-center gap-2",
                            activeSection === section.id
                              ? "bg-[#0033A0]/10 text-[#0033A0] font-semibold"
                              : "text-[#5A6070] hover:text-[#E8ECF1]"
                          )}
                        >
                          <SectionIcon name={section.icon} className="w-3.5 h-3.5 flex-shrink-0" />
                          {section.title}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div>

                {/* Reading meta */}
                <div className="flex items-center gap-3 text-xs text-[#5A6070]">
                  <span className="flex items-center gap-1.5">
                    <ScrollText className="w-3.5 h-3.5" />
                    {summarySections.length} sections
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {readingTime} min read
                  </span>
                  <span className="text-[#5A6070]/50">|</span>
                  <span className="text-[#0033A0]">{content.pages} pages</span>
                </div>

                {/* Section cards */}
                {summarySections.map((section, idx) => (
                  <motion.div
                    key={section.id}
                    ref={(el) => { sectionRefs.current[section.id] = el; }}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="glass-panel rounded-xl overflow-hidden"
                  >
                    {/* Section header */}
                    <div className="bg-[#1A1D28]/80 px-6 py-4 border-b border-[#0033A0]/10 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#0033A0]/10 flex items-center justify-center flex-shrink-0">
                        <SectionIcon name={section.icon} className="w-4 h-4 text-[#0033A0]" />
                      </div>
                      <h3 className="text-base font-bold text-[#E8ECF1]">
                        {section.title}
                      </h3>
                      <span className="ml-auto text-[10px] font-mono text-[#5A6070]">
                        §{idx + 1}
                      </span>
                    </div>

                    {/* Section content */}
                    <div className="px-6 py-5">
                      <div
                        className="text-[#E8ECF1] leading-relaxed text-[16px] space-y-3 [&_p]:text-[#C8CDD4] [&_strong]:text-[#E8ECF1] [&_strong]:font-semibold [&_ul]:space-y-1.5 [&_li]:text-[#C8CDD4] [&_li]:leading-relaxed [&_li]:pl-1 [&_li::marker]:text-[#0033A0]"
                        dangerouslySetInnerHTML={{ __html: section.content }}
                      />
                    </div>
                  </motion.div>
                ))}

                {/* Interactive diagram */}
              {/* Interactive system diagram */}
              {(() => {
                const systemMap: Record<string, string> = {
                  "24": "electrical", "28": "fuel", "29": "hydraulic",
                  "21": "air", "26": "fire", "27": "flight_controls",
                  "32": "landing_gear", "G70": "powerplant", "G71": "powerplant",
                  "G72": "powerplant", "G73": "powerplant", "G74": "powerplant",
                  "G75": "powerplant", "G76": "powerplant", "G77": "powerplant",
                  "G78": "powerplant", "G79": "powerplant", "G80": "powerplant",
                };
                const type = systemMap[ata] || null;
                return type ? (
                  <div className="animate-fade-in">
                    <ReactFlowSystemDiagram
                      title={content.title}
                      ata={ata}
                      systemType={type as "electrical" | "fuel" | "hydraulic" | "air" | "fire" | "flight_controls" | "landing_gear" | "powerplant" | "generic"}
                    />
                  </div>
                ) : null;
              })()}

                {/* Inline illustrations */}
                {content.images && content.images.length > 0 && (
                  <div className="glass-panel rounded-xl p-6">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-[#0033A0] mb-4 flex items-center gap-2">
                      <Image className="w-4 h-4" />
                      SYSTEM ILLUSTRATIONS &amp; DIAGRAMS
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      {content.images.slice(0, 12).map((img, i) => (
                        <motion.div
                          key={img.filename}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.04 }}
                          className="group cursor-pointer glass-panel rounded-lg overflow-hidden hover:border-[#0033A0]/50 transition-all"
                          onClick={() => { setLightboxIndex(i); setLightboxOpen(true); }}
                        >
                          <div className="relative aspect-[4/3] bg-[#0A0E17] flex items-center justify-center">
                            <img
                              src={`/images/ata${content.ata}/${img.filename}`}
                              alt={img.caption || `System diagram`}
                              className="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                            />
                          </div>
                          <div className="p-2">
                            <p className="text-[9px] text-[#5A6070]">Page {img.pageNumber}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    {content.images.length > 12 && (
                      <button onClick={() => setActiveTab("images")} className="w-full text-xs text-[#0033A0] hover:text-[#0033A0]/80 pt-3">
                        View all {content.images.length} images →
                      </button>
                    )}
                  </div>
                )}

                {/* KEY POINTS */}
                {content.keyPoints && content.keyPoints.length > 0 && (
                  <div className="glass-panel rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-5 pb-4 border-b border-[#0033A0]/10">
                      <div className="w-7 h-7 rounded-lg bg-[#00A86B]/10 flex items-center justify-center">
                        <Lightbulb className="w-4 h-4 text-[#00A86B]" />
                      </div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-[#E8ECF1]">
                        Key Points for Exam
                      </h3>
                      <span className="ml-auto text-[10px] font-mono text-[#5A6070]">
                        {content.keyPoints.length} items
                      </span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {content.keyPoints.map((kp, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="bg-[#1A1D28]/50 rounded-lg p-4 border-l-3 border-[#00A86B]/50 hover:border-[#00A86B] transition-all"
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-[#00A86B]/15 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-[#00A86B] mt-0.5">
                              {i + 1}
                            </span>
                            <div>
                              <h4 className="text-sm font-semibold text-[#E8ECF1] mb-1">
                                {kp.title}
                              </h4>
                              <p className="text-xs text-[#5A6070] leading-relaxed">
                                {kp.content}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CRITICAL LIMITATIONS */}
                {content.limitations && content.limitations.length > 0 && (
                  <div className="glass-panel rounded-xl p-6 border-l-4 border-[#F5A623]/50">
                    <div className="flex items-center gap-2 mb-5 pb-4 border-b border-[#F5A623]/10">
                      <div className="w-7 h-7 rounded-lg bg-[#F5A623]/10 flex items-center justify-center">
                        <AlertCircle className="w-4 h-4 text-[#F5A623]" />
                      </div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-[#E8ECF1]">
                        Critical Limitations
                      </h3>
                      <span className="ml-auto text-[10px] font-mono text-[#F5A623]">
                        Memorize for exam
                      </span>
                    </div>
                    <div className="overflow-hidden rounded-lg border border-[#0033A0]/15">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-[#1A1D28]">
                            <th className="text-left p-3.5 text-[#5A6070] font-semibold uppercase text-[10px] tracking-wider w-[35%]">Parameter</th>
                            <th className="text-left p-3.5 text-[#5A6070] font-semibold uppercase text-[10px] tracking-wider w-[30%]">Limit</th>
                            <th className="text-left p-3.5 text-[#5A6070] font-semibold uppercase text-[10px] tracking-wider">Condition</th>
                          </tr>
                        </thead>
                        <tbody>
                          {content.limitations.map((lim, i) => (
                            <tr key={i} className={cn("border-t border-[#0033A0]/10", i % 2 === 0 && "bg-[#1A1D28]/30")}>
                              <td className="p-3.5 text-sm text-[#E8ECF1] font-medium">{lim.parameter}</td>
                              <td className="p-3.5">
                                <code className="text-[#F5A623] bg-[#0A0E17] px-2.5 py-1 rounded font-mono text-xs font-semibold">
                                  {lim.value} {lim.unit}
                                </code>
                              </td>
                              <td className="p-3.5 text-xs text-[#5A6070]">{lim.condition || "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* === IMAGES TAB === */}
          {activeTab === "images" && (
            <div>
              {content.images && content.images.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {content.images.map((img, i) => (
                    <motion.div
                      key={img.filename}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="group cursor-pointer"
                      onClick={() => {
                        setLightboxIndex(i);
                        setLightboxOpen(true);
                      }}
                    >
                      <div className="glass-panel rounded-xl overflow-hidden hover:border-[#0033A0]/50 transition-all">
                        <div className="relative aspect-[4/3] bg-[#1A1D28]">
                          <img
                            src={`/images/ata${content.ata}/${img.filename}`}
                            alt={img.caption || `ATA ${content.ata} image ${i + 1}`}
                            className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E17]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                            <Maximize2 className="w-4 h-4 text-[#E8ECF1] ml-auto" />
                          </div>
                        </div>
                        {img.caption && (
                          <div className="p-3">
                            <p className="text-xs text-[#5A6070] line-clamp-2">
                              {img.caption}
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <Image className="w-16 h-16 text-[#5A6070] mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-[#E8ECF1] mb-2">
                    System Diagrams &amp; Illustrations
                  </h3>
                  <p className="text-[#5A6070] max-w-md mx-auto mb-4">
                    Detailed technical diagrams, schematics, and illustrations for 
                    ATA {content.ata} are being prepared.
                  </p>
                  {ata === "24" && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto mt-6">
                      {[
                        { label: "Power Distribution", icon: Zap },
                        { label: "Bus Architecture", icon: Layers },
                        { label: "Generator System", icon: RotateCcw },
                        { label: "Battery Layout", icon: AlertCircle },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="glass-panel rounded-xl p-4 text-center hover:border-[#0033A0]/30 transition-all cursor-pointer group"
                        >
                          <item.icon className="w-6 h-6 text-[#5A6070] mx-auto mb-2 group-hover:text-[#0033A0] transition-colors" />
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5A6070] group-hover:text-[#E8ECF1] transition-colors">
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* === FLASHCARDS TAB === */}
          {activeTab === "flashcards" && (
            <div className="max-w-lg mx-auto">
              {flashcards.length === 0 ? (
                <div className="text-center py-20">
                  <Layers className="w-12 h-12 text-[#5A6070] mx-auto mb-4" />
                  <p className="text-[#5A6070]">No flashcards yet.</p>
                </div>
              ) : (
                <>
                  <div className="text-center mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-[#5A6070] uppercase tracking-wider">
                        Card {currentCard + 1} of {flashcards.length}
                      </span>
                      <span className="text-xs text-[#00A86B]">
                        {Object.keys(cardRatings).length} rated
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#1A1D28] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0033A0] rounded-full transition-all duration-300"
                        style={{
                          width: `${((currentCard + 1) / flashcards.length) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <motion.div
                    key={currentCard}
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setCardFlipped(!cardFlipped)}
                    className="glass-panel rounded-xl p-10 min-h-[260px] flex items-center justify-center cursor-pointer transition-all duration-300 hover:border-[#0033A0]/50 relative select-none"
                  >
                    {flashcards[currentCard].difficulty && (
                      <span
                        className={cn(
                          "absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                          flashcards[currentCard].difficulty === "easy"
                            ? "text-[#00A86B] bg-[#00A86B]/10"
                            : flashcards[currentCard].difficulty === "medium"
                            ? "text-[#F5A623] bg-[#F5A623]/10"
                            : "text-[#E53935] bg-[#E53935]/10"
                        )}
                      >
                        {flashcards[currentCard].difficulty}
                      </span>
                    )}
                    <div className="text-center">
                      <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#5A6070] mb-3 block">
                        {cardFlipped ? "ANSWER" : "QUESTION"}
                      </span>
                      <p className="text-lg font-semibold text-[#E8ECF1] leading-relaxed">
                        {cardFlipped
                          ? flashcards[currentCard].back
                          : flashcards[currentCard].front}
                      </p>
                      {!cardFlipped && flashcards[currentCard].hint && (
                        <p className="text-xs text-[#5A6070] mt-4 italic">
                          Hint: {flashcards[currentCard].hint}
                        </p>
                      )}
                    </div>
                    {!cardFlipped && (
                      <div className="absolute bottom-4 right-4">
                        <Eye className="w-4 h-4 text-[#5A6070] animate-pulse" />
                      </div>
                    )}
                  </motion.div>

                  {cardFlipped && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-center gap-4 mt-4"
                    >
                      <button
                        onClick={() => {
                          setCardRatings((prev) => ({
                            ...prev,
                            [currentCard]: "hard",
                          }));
                          setCurrentCard(
                            Math.min(flashcards.length - 1, currentCard + 1)
                          );
                          setCardFlipped(false);
                        }}
                        className="flex items-center gap-2 px-6 py-3 rounded-lg border border-[#E53935]/30 bg-[#E53935]/5 text-[#E53935] text-sm font-semibold hover:bg-[#E53935]/10 transition-all"
                      >
                        <ThumbsDown className="w-4 h-4" />
                        STILL LEARNING
                      </button>
                      <button
                        onClick={() => {
                          setCardRatings((prev) => ({
                            ...prev,
                            [currentCard]: "easy",
                          }));
                          setCurrentCard(
                            Math.min(flashcards.length - 1, currentCard + 1)
                          );
                          setCardFlipped(false);
                        }}
                        className="flex items-center gap-2 px-6 py-3 rounded-lg border border-[#00A86B]/30 bg-[#00A86B]/5 text-[#00A86B] text-sm font-semibold hover:bg-[#00A86B]/10 transition-all"
                      >
                        <ThumbsUp className="w-4 h-4" />
                        GOT IT
                      </button>
                    </motion.div>
                  )}

                  <div className="flex justify-between items-center mt-6">
                    <button
                      onClick={() => {
                        setCurrentCard(Math.max(0, currentCard - 1));
                        setCardFlipped(false);
                      }}
                      disabled={currentCard === 0}
                      className="flex items-center gap-1 text-xs text-[#5A6070] hover:text-[#E8ECF1] transition-colors disabled:opacity-30"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      PREV
                    </button>

                    <span className="text-xs text-[#5A6070]">
                      {currentCard === flashcards.length - 1 ? (
                        <button
                          onClick={() => {
                            setCurrentCard(0);
                            setCardFlipped(false);
                            setCardRatings({});
                          }}
                          className="text-[#0033A0] hover:text-[#0033A0]/80 flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          REVIEW ALL
                        </button>
                      ) : null}
                    </span>

                    <button
                      onClick={() => {
                        setCurrentCard(
                          Math.min(flashcards.length - 1, currentCard + 1)
                        );
                        setCardFlipped(false);
                      }}
                      disabled={currentCard === flashcards.length - 1}
                      className="flex items-center gap-1 text-xs text-[#5A6070] hover:text-[#E8ECF1] transition-colors disabled:opacity-30"
                    >
                      NEXT
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* === QUIZ TAB === */}
          {activeTab === "quiz" && (
            <div className="max-w-2xl mx-auto">
              {!showQuiz ? (
                <div className="text-center py-16">
                  <Brain className="w-16 h-16 text-[#0033A0] mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-[#E8ECF1] mb-2">
                    Knowledge Check
                  </h2>
                  <p className="text-[#5A6070] mb-6">
                    {questions.length} questions to test your understanding
                  </p>
                  <button
                    onClick={() => {
                      setShowQuiz(true);
                      resetQuiz();
                    }}
                    className="btn-boeing"
                  >
                    START QUIZ
                  </button>
                </div>
              ) : quizComplete ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 rounded-full border-4 border-[#00A86B] flex items-center justify-center mx-auto mb-6">
                    <span className="text-2xl font-bold text-[#00A86B]">
                      {Math.round((score / questions.length) * 100)}%
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-[#E8ECF1] mb-2">
                    Quiz Complete
                  </h2>
                  <p className="text-[#5A6070] mb-2">
                    {score} / {questions.length} correct
                  </p>
                  <p className="text-sm text-[#5A6070] mb-6">
                    {score === questions.length
                      ? "Perfect score! Outstanding."
                      : score >= questions.length * 0.8
                      ? "Great job! You know this chapter well."
                      : score >= questions.length * 0.6
                      ? "Good effort. Review the flashcards to improve."
                      : "Keep studying. Focus on the key points section."}
                  </p>
                  <div className="flex gap-3 justify-center">
                    <button onClick={resetQuiz} className="btn-boeing">
                      RETAKE QUIZ
                    </button>
                    <button
                      onClick={() => {
                        setShowQuiz(false);
                        resetQuiz();
                      }}
                      className="btn-ghost"
                    >
                      BACK TO OVERVIEW
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-[#5A6070] uppercase tracking-wider">
                        Question {currentQ + 1} of {questions.length}
                      </span>
                      <span className="text-xs text-[#00A86B]">
                        Score: {score}/{currentQ + (selectedAnswer ? 1 : 0)}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#1A1D28] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0033A0] rounded-full transition-all duration-300"
                        style={{
                          width: `${
                            ((currentQ + 1) / questions.length) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="glass-panel rounded-xl p-8">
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
                              onClick={() =>
                                !showExplanation && handleAnswer(opt)
                              }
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

                    {currentQuestion.type === "true_false" && (
                      <div className="flex gap-3">
                        {["True", "False"].map((opt) => (
                          <button
                            key={opt}
                            onClick={() =>
                              !showExplanation && handleAnswer(opt)
                            }
                            disabled={showExplanation}
                            className={cn(
                              "flex-1 p-4 rounded-lg border text-center font-semibold transition-all",
                              selectedAnswer === opt && !showExplanation
                                ? "border-[#0033A0] bg-[#0033A0]/10 text-[#E8ECF1]"
                                : showExplanation &&
                                  opt === currentQuestion.correctAnswer
                                ? "border-[#00A86B] bg-[#00A86B]/10 text-[#00A86B]"
                                : selectedAnswer === opt && showExplanation
                                ? "border-[#E53935] bg-[#E53935]/10 text-[#E53935]"
                                : "border-[#1A1D28] text-[#5A6070] hover:border-[#0033A0]/30"
                            )}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {currentQuestion.type === "fill_blank" && (
                      <div>
                        <input
                          type="text"
                          placeholder="Type your answer..."
                          value={selectedAnswer || ""}
                          onChange={(e) =>
                            !showExplanation &&
                            setSelectedAnswer(e.target.value)
                          }
                          disabled={showExplanation}
                          className="w-full bg-[#1A1D28] border border-[#0033A0]/20 rounded-lg px-4 py-3 text-[#E8ECF1] text-sm focus:outline-none focus:border-[#0033A0]/50"
                        />
                        {!showExplanation && (
                          <button
                            onClick={() =>
                              selectedAnswer &&
                              handleAnswer(selectedAnswer)
                            }
                            disabled={!selectedAnswer}
                            className="btn-boeing mt-3 w-full"
                          >
                            SUBMIT
                          </button>
                        )}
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
                            {currentQuestion.realWorldExample && (
                              <p className="text-xs text-[#F5A623] mt-2 italic">
                                Real-world:{" "}
                                {currentQuestion.realWorldExample}
                              </p>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {showExplanation && (
                      <button onClick={nextQuestion} className="btn-boeing mt-4 w-full">
                        {currentQ + 1 < questions.length
                          ? "NEXT QUESTION"
                          : "SEE RESULTS"}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* === TROUBLESHOOTING TAB === */}
          {activeTab === "troubleshooting" && (
            <div className="space-y-6">
              {content.troubleshooting &&
              content.troubleshooting.scenarios.length > 0 ? (
                <>
                  <h3 className="text-lg font-bold text-[#F5A623] flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    {content.troubleshooting.title}
                  </h3>
                  {content.troubleshooting.scenarios.map((scenario, i) => (
                    <div key={i} className="glass-panel rounded-xl p-6">
                      <div className="flex items-start gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-[#F5A623]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <AlertCircle className="w-4 h-4 text-[#F5A623]" />
                        </div>
                        <div>
                          <h4 className="text-base font-semibold text-[#E8ECF1]">
                            {scenario.symptom}
                          </h4>
                          {scenario.eicasMessage && (
                            <code className="inline-block mt-1 text-xs bg-[#1A1D28] text-[#F5A623] px-2 py-0.5 rounded font-mono">
                              EICAS: {scenario.eicasMessage}
                            </code>
                          )}
                        </div>
                      </div>
                      <div className="space-y-2 ml-11">
                        {scenario.steps.map((step, j) => (
                          <div
                            key={j}
                            className="flex items-start gap-3 text-sm"
                          >
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#0033A0]/10 text-[#0033A0] text-xs font-bold flex items-center justify-center">
                              {j + 1}
                            </span>
                            <div>
                              <p className="text-[#E8ECF1]">{step.action}</p>
                              <p className="text-xs text-[#00A86B] mt-0.5">
                                Expected: {step.expected}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                <div className="text-center py-20">
                  <Wrench className="w-12 h-12 text-[#5A6070] mx-auto mb-4" />
                  <p className="text-[#5A6070]">
                    Troubleshooting scenarios coming soon.
                  </p>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Lightbox */}
        {lightboxOpen && content.images && content.images.length > 0 && (
          <div
            className="fixed inset-0 z-50 bg-[#0A0E17]/95 backdrop-blur-sm flex items-center justify-center"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 text-[#E8ECF1] hover:text-[#0033A0] transition-colors z-10"
            >
              <X className="w-6 h-6" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(
                  (lightboxIndex - 1 + content.images!.length) %
                    content.images!.length
                );
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E8ECF1] hover:text-[#0033A0] transition-colors glass-panel p-3 rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <motion.div
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-[90vw] max-h-[85vh] relative"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={`/images/ata${content.ata}/${content.images![lightboxIndex].filename}`}
                alt={content.images![lightboxIndex].caption || `Image ${lightboxIndex + 1}`}
                className="max-w-full max-h-[85vh] object-contain rounded-xl"
              />
              {content.images![lightboxIndex].caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-[#0A0E17]/90 p-4 rounded-b-xl">
                  <p className="text-sm text-[#E8ECF1]">
                    {content.images![lightboxIndex].caption}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-[#5A6070]">
                      Page {content.images![lightboxIndex].pageNumber}
                    </span>
                    <span className="text-xs text-[#5A6070]">
                      {lightboxIndex + 1} / {content.images!.length}
                    </span>
                  </div>
                </div>
              )}
            </motion.div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(
                  (lightboxIndex + 1) % content.images!.length
                );
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#E8ECF1] hover:text-[#0033A0] transition-colors glass-panel p-3 rounded-full"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
