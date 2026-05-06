"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Plane,
  Zap,
  Droplets,
  Gauge,
  Cog,
  Wind,
  Flame,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Hotspot {
  id: string;
  label: string;
  ata: string;
  icon: React.ReactNode;
  description: string;
  x: number;
  y: number;
}

const hotspots: Hotspot[] = [
  {
    id: "engine-l",
    label: "GEnx Engine (Left)",
    ata: "G70-G80",
    icon: <Flame className="w-4 h-4" />,
    description: "General Electric GEnx-1B high-bypass turbofan. 70,000 lbs thrust. Composite fan case and blades.",
    x: 28, y: 48,
  },
  {
    id: "engine-r",
    label: "GEnx Engine (Right)",
    ata: "G70-G80",
    icon: <Flame className="w-4 h-4" />,
    description: "General Electric GEnx-1B high-bypass turbofan. 70,000 lbs thrust. Composite fan case and blades.",
    x: 72, y: 48,
  },
  {
    id: "apu",
    label: "APU",
    ata: "49",
    icon: <Zap className="w-4 h-4" />,
    description: "Auxiliary Power Unit in tail cone. Provides 235V AC power and pneumatic power on ground.",
    x: 50, y: 14,
  },
  {
    id: "nose-gear",
    label: "Nose Landing Gear",
    ata: "32",
    icon: <Gauge className="w-4 h-4" />,
    description: "Dual-wheel nose gear. Retracts forward. Steered hydraulically through rudder pedals.",
    x: 15, y: 72,
  },
  {
    id: "main-gear",
    label: "Main Landing Gear",
    ata: "32",
    icon: <Gauge className="w-4 h-4" />,
    description: "Four-wheel bogie main gear. Carbon brakes. Retracts inward into fuselage belly.",
    x: 55, y: 72,
  },
  {
    id: "cockpit",
    label: "Flight Deck",
    ata: "31",
    icon: <Cog className="w-4 h-4" />,
    description: "Dual-crew glass cockpit. 5x 15.1-inch LCD displays. Cursor Control Devices. HUD for both pilots.",
    x: 8, y: 32,
  },
  {
    id: "rat",
    label: "Ram Air Turbine",
    ata: "24",
    icon: <Wind className="w-4 h-4" />,
    description: "Emergency power unit. Deploys from right belly fairing. Provides essential AC/DC power.",
    x: 62, y: 65,
  },
  {
    id: "cac-inlet",
    label: "CAC Inlets",
    ata: "21",
    icon: <Wind className="w-4 h-4" />,
    description: "Cabin Air Compressor inlets in belly fairing. Bleed-less architecture — electric CACs replace engine bleed.",
    x: 50, y: 68,
  },
  {
    id: "fuel-tank",
    label: "Fuel Tanks",
    ata: "28",
    icon: <Droplets className="w-4 h-4" />,
    description: "Three main tanks (Left Main, Center, Right Main). Total capacity ~126,000 L. No trim tank.",
    x: 50, y: 58,
  },
  {
    id: "aileron",
    label: "Ailerons / Flaperons",
    ata: "27",
    icon: <Plane className="w-4 h-4" />,
    description: "Two outboard ailerons + eight flaperons. Fly-by-wire. High-speed and low-speed modes.",
    x: 85, y: 40,
  },
  {
    id: "tail",
    label: "Horizontal / Vertical Stab",
    ata: "55",
    icon: <Plane className="w-4 h-4" />,
    description: "Composite stabilizers. Trimmable horizontal stabilizer. Rudder with 3 independent actuators.",
    x: 88, y: 16,
  },
];

export default function ExteriorPage() {
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#0A0E17]">
      <div className="border-b border-[#0033A0]/20 bg-[#0A0E17]/95 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-[#5A6070] hover:text-[#E8ECF1] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            HOME
          </Link>
          <span className="text-xs font-bold uppercase tracking-[2px] text-[#0033A0]">
            INTERACTIVE AIRCRAFT EXPLORER
          </span>
          <div className="w-20" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-extrabold text-[#E8ECF1] mb-2">
            B787-8 Aircraft Explorer
          </h1>
          <p className="text-[#5A6070]">
            Click hotspots on the aircraft to learn about key systems and components
          </p>
        </motion.div>

        {/* Aircraft diagram */}
        <div className="glass-panel rounded-xl p-6 mb-6">
          <div className="relative w-full max-w-3xl mx-auto">
            <svg
              viewBox="0 0 500 240"
              className="w-full h-auto"
              style={{ minHeight: "300px" }}
            >
              {/* Background grid */}
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1A1D28" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="500" height="240" fill="url(#grid)" />

              {/* Aircraft top-down silhouette */}
              <g transform="translate(40, 60)">
                {/* Fuselage */}
                <ellipse cx="210" cy="55" rx="185" ry="22" fill="#1A1D28" stroke="#0033A0" strokeWidth="1.5" />
                {/* Nose */}
                <ellipse cx="30" cy="55" rx="25" ry="18" fill="#252A36" stroke="#0033A0" strokeWidth="1" />
                {/* Tail section */}
                <ellipse cx="390" cy="55" rx="35" ry="12" fill="#252A36" stroke="#0033A0" strokeWidth="1" />

                {/* Wings */}
                <polygon points="130,55 100,95 90,95 60,60" fill="#1A1D28" stroke="#0033A0" strokeWidth="1" />
                <polygon points="290,55 320,95 330,95 360,60" fill="#1A1D28" stroke="#0033A0" strokeWidth="1" />

                {/* Horizontal stabilizer */}
                <polygon points="350,55 365,85 370,85 385,58" fill="#1A1D28" stroke="#0033A0" strokeWidth="0.8" />
                <polygon points="390,55 405,85 410,85 415,58" fill="#1A1D28" stroke="#0033A0" strokeWidth="0.8" />
                <polygon points="400,55 415,85 420,85 430,58" fill="#1A1D28" stroke="#0033A0" strokeWidth="0.8" />

                {/* Engines */}
                <rect x="105" y="74" width="40" height="14" rx="6" fill="#1A1D28" stroke="#F5A623" strokeWidth="1" />
                <rect x="275" y="74" width="40" height="14" rx="6" fill="#1A1D28" stroke="#F5A623" strokeWidth="1" />

                {/* Tail fin */}
                <rect x="395" y="35" width="6" height="25" rx="2" fill="#1A1D28" stroke="#0033A0" strokeWidth="0.8" />

                {/* Landing gear indicators */}
                <circle cx="80" cy="65" r="3" fill="#252A36" stroke="#5A6070" strokeWidth="0.5" />
                <circle cx="210" cy="65" r="4" fill="#252A36" stroke="#5A6070" strokeWidth="0.5" />
                <circle cx="280" cy="65" r="4" fill="#252A36" stroke="#5A6070" strokeWidth="0.5" />

                {/* Window line */}
                <line x1="45" y1="52" x2="150" y2="52" stroke="#252A36" strokeWidth="1" strokeDasharray="2,1" />

                {/* B787 label */}
                <text x="210" y="42" textAnchor="middle" fill="#0033A0" fontSize="10" fontWeight="800" letterSpacing="6">
                  B787-8
                </text>
              </g>

              {/* Hotspots */}
              {hotspots.map((hs) => {
                const isSelected = selectedHotspot === hs.id;
                const isHovered = hoveredHotspot === hs.id;
                return (
                  <g key={hs.id}>
                    <circle
                      cx={`${hs.x}%`}
                      cy={`${hs.y}%`}
                      r={isSelected ? 12 : 8}
                      fill={isSelected ? "#0033A0" : "transparent"}
                      stroke={isSelected ? "#0033A0" : "#F5A623"}
                      strokeWidth={isSelected ? 2 : 1.5}
                      className={cn(
                        "transition-all duration-200 cursor-pointer",
                        isHovered ? "scale-125" : ""
                      )}
                      onClick={() =>
                        setSelectedHotspot(isSelected ? null : hs.id)
                      }
                      onMouseEnter={() => setHoveredHotspot(hs.id)}
                      onMouseLeave={() => setHoveredHotspot(null)}
                    />
                    <circle
                      cx={`${hs.x}%`}
                      cy={`${hs.y}%`}
                      r={isSelected ? 18 : 12}
                      fill="transparent"
                      stroke="#F5A623"
                      strokeWidth={0.5}
                      className={cn(
                        "animate-pulse-glow",
                        isSelected || isHovered ? "opacity-100" : "opacity-40"
                      )}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Hotspot labels - rendered as overlay buttons */}
            {hotspots.map((hs) => {
              const isSelected = selectedHotspot === hs.id;
              const isHovered = hoveredHotspot === hs.id;
              const show = isSelected || isHovered;
              return (
                <motion.div
                  key={`label-${hs.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: show ? 1 : 0 }}
                  className={cn(
                    "absolute text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded pointer-events-none",
                    isSelected
                      ? "bg-[#0033A0] text-white"
                      : "bg-[#0A0E17]/90 text-[#F5A623] border border-[#F5A623]/50"
                  )}
                  style={{
                    left: `${hs.x}%`,
                    top: `${hs.y}%`,
                    transform: "translate(-50%, -140%)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {hs.label}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Hotspot list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {hotspots.map((hs) => {
            const isSelected = selectedHotspot === hs.id;
            return (
              <motion.button
                key={hs.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedHotspot(isSelected ? null : hs.id)}
                className={cn(
                  "glass-panel rounded-xl p-4 text-left transition-all",
                  isSelected
                    ? "border-[#0033A0] bg-[#0033A0]/5"
                    : "hover:border-[#0033A0]/30 hover:scale-[1.01]"
                )}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center",
                      isSelected
                        ? "bg-[#0033A0]/15"
                        : "bg-[#1A1D28]"
                    )}
                  >
                    <span className={isSelected ? "text-[#0033A0]" : "text-[#5A6070]"}>
                      {hs.icon}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#E8ECF1]">{hs.label}</h4>
                    <span className="text-[10px] text-[#5A6070] uppercase tracking-wider">
                      ATA {hs.ata}
                    </span>
                  </div>
                  {hs.ata !== "G70-G80" && (
                    <Link
                      href={`/chapters/${hs.ata}`}
                      className="ml-auto text-[10px] text-[#0033A0] hover:text-[#0033A0]/80 flex items-center gap-1 no-underline"
                    >
                      STUDY
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
                {isSelected && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="text-xs text-[#5A6070] leading-relaxed mt-2 pt-2 border-t border-[#0033A0]/10"
                  >
                    {hs.description}
                  </motion.p>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
