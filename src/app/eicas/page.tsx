"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, AlertTriangle } from "lucide-react";
import EicasSimulator from "@/components/simulators/EicasSimulator";

export default function EicasPage() {
  return (
    <div className="min-h-screen bg-[#0A0E17]">
      <div className="border-b border-[#0033A0]/20 bg-[#0A0E17]/95 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm text-[#5A6070] hover:text-[#E8ECF1] transition-colors">
            <ChevronLeft className="w-4 h-4" />
            HOME
          </Link>
          <span className="text-xs font-bold uppercase tracking-[2px] text-[#F5A623]">
            EICAS SIMULATOR
          </span>
          <div className="w-20" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <AlertTriangle className="w-12 h-12 text-[#F5A623] mx-auto mb-4" />
          <h1 className="text-3xl font-extrabold text-[#E8ECF1] mb-2">
            EICAS Simulator
          </h1>
          <p className="text-[#5A6070] max-w-2xl mx-auto">
            Interactive Engine Indication and Crew Alerting System. Select training
            scenarios to see realistic engine parameters and CAS messages. Click
            messages to acknowledge, just like in the real flight deck.
          </p>
        </motion.div>

        <EicasSimulator />
      </div>
    </div>
  );
}
