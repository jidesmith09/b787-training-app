"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  Zap,
  BookOpen,
  Flame,
  RotateCcw,
  AlertTriangle,
  ChevronRight,
  Plane,
  Clock,
  Cpu,
} from "lucide-react";
import { getAllChapters } from "@/lib/content";

const categoryIcons: Record<string, React.ReactNode> = {
  Electrical: <Zap className="w-4 h-4" />,
  "Airframe Systems": <RotateCcw className="w-4 h-4" />,
  Avionics: <Cpu className="w-4 h-4" />,
  Powerplant: <Flame className="w-4 h-4" />,
  "Flight Controls": <Plane className="w-4 h-4" />,
  Structures: <AlertTriangle className="w-4 h-4" />,
  General: <BookOpen className="w-4 h-4" />,
};

const categoryColors: Record<string, string> = {
  Electrical: "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
  "Airframe Systems": "text-blue-400 border-blue-400/30 bg-blue-400/10",
  Avionics: "text-purple-400 border-purple-400/30 bg-purple-400/10",
  Powerplant: "text-orange-400 border-orange-400/30 bg-orange-400/10",
  "Flight Controls": "text-cyan-400 border-cyan-400/30 bg-cyan-400/10",
  Structures: "text-red-400 border-red-400/30 bg-red-400/10",
  General: "text-gray-400 border-gray-400/30 bg-gray-400/10",
};

export default function Home() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const chapters = useMemo(() => getAllChapters(), []);
  const availableChapters = useMemo(
    () => chapters.filter((c) => c.hasContent),
    [chapters]
  );
  const categories = useMemo(
    () => [...new Set(chapters.map((c) => c.category))],
    [chapters]
  );

  const filtered = useMemo(() => {
    return chapters.filter((c) => {
      const matchSearch =
        !search ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.ata.includes(search);
      const matchCat = !activeCategory || c.category === activeCategory;
      return matchSearch && matchCat;
    });
  }, [chapters, search, activeCategory]);

  return (
    <div className="min-h-screen bg-[#0A0E17]">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-[#0033A0]/20 bg-[#0A0E17]/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Plane className="w-6 h-6 text-[#0033A0]" />
            <span className="text-sm font-bold uppercase tracking-[2px] text-[#E8ECF1]">
              B787 TYPE TRAINING
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/eicas"
              className="text-xs font-semibold uppercase tracking-wider text-[#F5A623] hover:text-[#F5A623]/80 transition-colors"
            >
              EICAS SIM
            </Link>
            <Link
              href="/exterior"
              className="text-xs font-semibold uppercase tracking-wider text-[#5A6070] hover:text-[#E8ECF1] transition-colors"
            >
              AIRCRAFT EXPLORER
            </Link>
            <Link
              href="/exam"
              className="text-xs font-semibold uppercase tracking-wider text-[#5A6070] hover:text-[#E8ECF1] transition-colors"
            >
              EXAM SIMULATOR
            </Link>
            <Link
              href="/troubleshooting"
              className="text-xs font-semibold uppercase tracking-wider text-[#5A6070] hover:text-[#E8ECF1] transition-colors"
            >
              TROUBLESHOOTING
            </Link>
            <div className="h-4 w-px bg-[#0033A0]/30" />
            <div className="flex items-center gap-2 text-xs text-[#5A6070]">
              <Clock className="w-3.5 h-3.5" />
              <span>{availableChapters.length} / {chapters.length} chapters with content</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#0033A0]/20">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0033A0]/10 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block text-xs font-bold uppercase tracking-[3px] text-[#F5A623] mb-4">
              Boeing 787-8/9/10 (GEnx)
            </span>
            <h1 className="text-5xl font-extrabold text-[#E8ECF1] leading-tight mb-4">
              Dreamliner
              <br />
              <span className="text-[#0033A0]">Type Training</span>
            </h1>
            <p className="text-lg text-[#5A6070] max-w-lg mb-8">
              Master all 42 ATA chapters with interactive flashcards, quizzes,
              troubleshooting scenarios, and immersive 3D system exploration.
            </p>
            <div className="flex gap-3">
              <Link
                href="#chapters"
                className="btn-boeing inline-flex items-center gap-2 no-underline"
              >
                START STUDYING
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/exam"
                className="btn-ghost inline-flex items-center gap-2 no-underline"
              >
                PRACTICE EXAM
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats bar */}
      <div className="border-b border-[#0033A0]/20">
        <div className="max-w-7xl mx-auto px-6 py-4 grid grid-cols-4 gap-8">
          {[
            { label: "ATA Chapters", value: `${availableChapters.length}/42`, icon: BookOpen },
            { label: "Quiz Questions", value: `${availableChapters.length * 20}+`, icon: Zap },
            { label: "Flashcards", value: `${availableChapters.length * 15}+`, icon: Flame },
            { label: "Troubleshooting", value: `${availableChapters.length * 3}`, icon: AlertTriangle },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#0033A0]/10 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-[#0033A0]" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#E8ECF1]">
                  {stat.value}
                </div>
                <div className="text-xs text-[#5A6070] uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category filter */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-all ${
              !activeCategory
                ? "border-[#0033A0] bg-[#0033A0]/10 text-[#0033A0]"
                : "border-transparent text-[#5A6070] hover:text-[#E8ECF1]"
            }`}
          >
            ALL
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() =>
                setActiveCategory(activeCategory === cat ? null : cat)
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-all flex items-center gap-1.5 ${
                activeCategory === cat
                  ? categoryColors[cat] || "border-white/30 bg-white/10 text-white"
                  : "border-transparent text-[#5A6070] hover:text-[#E8ECF1]"
              }`}
            >
              {categoryIcons[cat]}
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="max-w-7xl mx-auto px-6 pb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5A6070]" />
          <input
            type="text"
            placeholder="Search chapters by name or ATA number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#1A1D28] border border-[#0033A0]/20 rounded-xl pl-12 pr-4 py-3 text-sm text-[#E8ECF1] placeholder:text-[#5A6070] focus:outline-none focus:border-[#0033A0]/50 transition-colors"
          />
        </div>
      </div>

      {/* Chapter grid */}
      <section id="chapters" className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((chapter, i) => (
            <motion.div
              key={chapter.ata}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
            >
              <Link
                href={
                  chapter.hasContent
                    ? `/chapters/${chapter.ata}`
                    : "#"
                }
                className={`block p-5 rounded-xl border transition-all duration-200 group ${
                  chapter.hasContent
                    ? "glass-panel hover:border-[#0033A0]/50 hover:scale-[1.02] cursor-pointer"
                    : "bg-[#1A1D28]/50 border-transparent opacity-40 cursor-not-allowed"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span
                      className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                        categoryColors[chapter.category] ||
                        "text-gray-400 border-gray-400/30 bg-gray-400/10"
                      }`}
                    >
                      ATA {chapter.ata}
                    </span>
                  </div>
                  {chapter.hasContent && (
                    <ChevronRight className="w-4 h-4 text-[#5A6070] group-hover:text-[#0033A0] group-hover:translate-x-0.5 transition-all" />
                  )}
                </div>
                <h3 className="text-base font-semibold text-[#E8ECF1] mb-1 group-hover:text-[#0033A0] transition-colors">
                  {chapter.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-[#5A6070]">
                  <span>{chapter.pages > 0 ? `${chapter.pages} pages` : "Not yet extracted"}</span>
                  {chapter.hasContent && (
                    <>
                      <span className="text-[#5A6070]/50">|</span>
                      <span className="text-[#00A86B]">Available</span>
                    </>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-[#5A6070] text-lg">
              No chapters match your search.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
