"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  Zap,
  Droplets,
  Wind,
  Shield,
  AlertTriangle,
  Thermometer,
  Power,
  Gauge,
  Info,
  ArrowRight,
  X,
  Crosshair,
  Sun,
  Plane,
  Cog,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PanelZone {
  id: string;
  label: string;
  ata: string;
  description: string;
  icon: React.ReactNode;
  x: number;
  y: number;
  w: number;
  h: number;
  items: { name: string; detail: string }[];
}

const zones: PanelZone[] = [
  {
    id: "p5-forward",
    label: "P5 Forward Overhead Panel",
    ata: "24/28/29",
    description: "Primary systems control panel containing electrical power management, hydraulic control, fuel management, air systems, and ice protection controls.",
    icon: <Zap className="w-4 h-4" />,
    x: 28, y: 3, w: 44, h: 15,
    items: [
      { name: "Electrical Panel", detail: "Generator control switches, bus tie switches, APU generator controls. Manages 235V AC, 115V AC, and 28V DC distribution." },
      { name: "Hydraulic Panel", detail: "EDP (Engine Driven Pump) switches, DEMAND pump selectors, hydraulic quantity indicators for all 3 systems." },
      { name: "Fuel Panel", detail: "Crossfeed switches, fuel jettison controls, pump controls for Left Main, Center, and Right Main tanks." },
      { name: "Air Systems", detail: "Pack control selectors, cabin altitude controls, bleed air system controls (bleed-less architecture)." },
      { name: "Ice Protection", detail: "Wing anti-ice, engine anti-ice switches. Window heat controls. Probe heat system status." },
    ],
  },
  {
    id: "p5-aft",
    label: "P5 Aft Overhead Panel",
    ata: "33/26/35",
    description: "Rear overhead panel containing lighting controls, fire protection system, oxygen system controls, and circuit breakers.",
    icon: <Shield className="w-4 h-4" />,
    x: 28, y: 19, w: 44, h: 10,
    items: [
      { name: "Fire Protection", detail: "Engine fire switches, APU fire switch, cargo fire controls, fire detection test switches. Bottle discharge indicators." },
      { name: "Lighting Controls", detail: "Exterior lights (nav, strobe, beacon, landing, taxi, runway turnoff). Interior cockpit and cabin lighting." },
      { name: "Oxygen System", detail: "Crew oxygen pressure indicator, passenger oxygen deployment controls, oxygen mask test function." },
    ],
  },
  {
    id: "p1-captain",
    label: "P1 Captain's Instrument Panel",
    ata: "31",
    description: "Primary flight displays for the Captain: PFD, Navigation Display, EICAS, and standby instruments.",
    icon: <Gauge className="w-4 h-4" />,
    x: 1, y: 22, w: 25, h: 28,
    items: [
      { name: "Primary Flight Display (PFD)", detail: "15.1-inch LCD. Shows attitude, airspeed, altitude, heading, vertical speed, flight mode annunciator, and ILS deviation." },
      { name: "Navigation Display (ND)", detail: "15.1-inch LCD. Shows map, weather radar, TCAS, FMC route waypoints, airports, navaids, and terrain." },
      { name: "Standby Instruments", detail: "Integrated standby flight display (ISFD). Shows attitude, airspeed, and altitude in case of primary display failure." },
      { name: "Glareshield Panel", detail: "EFIS control panel, mode control panel (MCP), altitude selector, heading selector, speed selector." },
    ],
  },
  {
    id: "p10-center",
    label: "P10 Center Instrument Panel",
    ata: "31",
    description: "Center displays including dual Multi-Function Displays (MFDs) for systems synoptics and checklists.",
    icon: <Cog className="w-4 h-4" />,
    x: 38, y: 22, w: 24, h: 28,
    items: [
      { name: "Engine Indication Display", detail: "Shows N1, N2, EGT (Exhaust Gas Temperature), fuel flow, oil pressure, oil temperature for both engines." },
      { name: "EICAS Display (Upper)", detail: "Engine Indication and Crew Alerting System. Shows primary engine parameters and alert messages (Advisory, Caution, Warning)." },
      { name: "EICAS Display (Lower)", detail: "Secondary engine parameters, system synoptics (ELEC, HYD, FUEL, AIR, DOOR, GEAR, FCTL pages), and status messages." },
      { name: "MFD (Multi-Function Display)", detail: "Displays checklists, charts, airport diagrams, system schematics, and video from cabin cameras." },
      { name: "Cursor Control Device (CCD)", detail: "Trackball-style device on center console used to navigate menus on any display. 2 CCDs on center console." },
    ],
  },
  {
    id: "p3-fo",
    label: "P3 First Officer's Panel",
    ata: "31",
    description: "Mirror of the Captain's panel with independent PFD and Navigation Display for the First Officer.",
    icon: <Gauge className="w-4 h-4" />,
    x: 75, y: 22, w: 24, h: 28,
    items: [
      { name: "FO Primary Flight Display", detail: "Identical to Captain's PFD but configurable for First Officer preferences and display options." },
      { name: "FO Navigation Display", detail: "Identical to Captain's ND with independent range and mode selections for cross-checking." },
      { name: "HUD (Head-Up Display)", detail: "Available for both pilots. Projects PFD data onto a transparent combiner glass, enabling heads-up flying." },
    ],
  },
  {
    id: "p8-console",
    label: "P8 Center Console / Pedestal",
    ata: "27/32/22",
    description: "Central control console with thrust levers, flap lever, speed brake, stabilizer trim, radio tuning panels, and cursor control devices.",
    icon: <Plane className="w-4 h-4" />,
    x: 40, y: 52, w: 20, h: 20,
    items: [
      { name: "Thrust Levers", detail: "2 levers controlling GEnx engine thrust. Auto-throttle system with back-drive servos for tactile feedback." },
      { name: "Flap/Slat Lever", detail: "Gate-detented. Positions: UP, 1, 5, 15, 20, 25, 30. Each gate corresponds to specific slat/flap settings." },
      { name: "Speed Brake Lever", detail: "Controls spoiler deployment for drag and roll control. Also used for speed brake extension on landing." },
      { name: "Stabilizer Trim", detail: "Electric trim switches. Alternate trim levers on either side. Trim wheel provides mechanical backup." },
      { name: "Parking Brake", detail: "Pedestal-mounted lever. Sets brakes for parking. Red warning light when parking brake is set." },
      { name: "Radio Tuning Panels", detail: "3 RMPs (Radio Management Panels). Tune VHF, HF, NAV radios. Backup to FMC-based tuning." },
      { name: "CCDs", detail: "2 Cursor Control Devices (trackballs). Navigate display menus, select checklists, adjust system settings." },
    ],
  },
  {
    id: "p61-side",
    label: "P61 Side Console (Captain)",
    ata: "32/52",
    description: "Left side console with tiller, gear lever, alternate gear extension, and cockpit door controls.",
    icon: <AlertTriangle className="w-4 h-4" />,
    x: 1, y: 52, w: 18, h: 18,
    items: [
      { name: "Nose Wheel Tiller", detail: "Steers the nose wheel ±70°. Overrides rudder pedal steering for ground maneuvering at low speeds." },
      { name: "Landing Gear Lever", detail: "UP / OFF / DOWN positions. Red indicator lights during transit, green when down and locked." },
      { name: "Auto Brake Selector", detail: "RTO (Rejected Takeoff) and 1-2-3-4-MAX settings. Controls automatic braking force on landing." },
      { name: "Cockpit Door Switch", detail: "Controls electronic locking of the reinforced cockpit door. AUTO / UNLOCK positions." },
    ],
  },
  {
    id: "p62-side",
    label: "P62 Side Console (First Officer)",
    ata: "32/52",
    description: "Right side console with tiller, alternate gear extension, rudder trim, and observer seat controls.",
    icon: <AlertTriangle className="w-4 h-4" />,
    x: 81, y: 52, w: 18, h: 18,
    items: [
      { name: "FO Nose Wheel Tiller", detail: "Right-side tiller. Both tillers can be used independently for ground steering." },
      { name: "Rudder Trim", detail: "Electric rudder trim knob. Adjusts neutral position of rudder pedals for asymmetric conditions." },
      { name: "Observer Seat", detail: "Jump seat controls behind FO position. Includes audio panel access for third crew member." },
    ],
  },
];

export default function CockpitPage() {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [activeSim, setActiveSim] = useState<string | null>(null);

  const selectedPanel = zones.find((z) => z.id === selectedZone);

  return (
    <div className="min-h-screen bg-[#0A0E17]">
      {/* Nav */}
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
            INTERACTIVE FLIGHT DECK
          </span>
          <div className="w-20" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-extrabold text-[#E8ECF1] mb-2">
            B787-8 Flight Deck Explorer
          </h1>
          <p className="text-[#5A6070] max-w-2xl mx-auto">
            Click any panel or instrument to learn about its function, systems,
            and operational procedures. Hover for quick identification.
          </p>
        </motion.div>

        {/* Layout tabs */}
        <div className="flex justify-center gap-2 mb-8">
          {[
            { id: "overhead", label: "OVERHEAD PANEL", icon: Zap },
            { id: "instruments", label: "INSTRUMENTS", icon: Gauge },
            { id: "console", label: "CENTER CONSOLE", icon: Cog },
            { id: "all", label: "FULL LAYOUT", icon: Plane },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSim(tab.id === activeSim ? null : tab.id)}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all flex items-center gap-2",
                activeSim === tab.id
                  ? "border-[#0033A0] bg-[#0033A0]/10 text-[#0033A0]"
                  : "border-transparent text-[#5A6070] hover:text-[#E8ECF1] hover:border-[#0033A0]/20"
              )}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Flight Deck Diagram */}
        <div className="glass-panel rounded-xl p-4 sm:p-6 mb-8">
          <div className="relative w-full max-w-4xl mx-auto">
            <svg
              viewBox="0 0 500 340"
              className="w-full h-auto"
              style={{ minHeight: "300px" }}
            >
              {/* Cockpit outline */}
              <defs>
                <linearGradient id="panelGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#252A36" />
                  <stop offset="100%" stopColor="#1A1D28" />
                </linearGradient>
                <filter id="panelShadow">
                  <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000" floodOpacity="0.5" />
                </filter>
              </defs>

              {/* Flight deck floor plan */}
              <rect x="5" y="15" width="490" height="310" rx="8" fill="#0A0E17" stroke="#0033A0" strokeWidth="1" strokeOpacity="0.3" />

              {/* Seat positions */}
              <circle cx="90" cy="180" r="8" fill="none" stroke="#5A6070" strokeWidth="0.5" strokeDasharray="2,2" />
              <circle cx="410" cy="180" r="8" fill="none" stroke="#5A6070" strokeWidth="0.5" strokeDasharray="2,2" />

              {/* Panel zones */}
              {zones.map((zone) => {
                const isSelected = selectedZone === zone.id;
                const isHovered = hoveredZone === zone.id;
                const opacity = activeSim
                  ? zone.id.includes(activeSim === "overhead" ? "p5" : activeSim === "instruments" ? "p1" : activeSim === "console" ? "p8" : "") || activeSim === "all"
                    ? 1
                    : 0.3
                  : 1;
                return (
                  <g key={zone.id} opacity={opacity}>
                    <rect
                      x={`${zone.x}%`}
                      y={`${zone.y}%`}
                      width={`${zone.w}%`}
                      height={`${zone.h}%`}
                      rx="4"
                      fill={isSelected ? "rgba(0,51,160,0.2)" : "url(#panelGrad)"}
                      stroke={isSelected ? "#0033A0" : isHovered ? "#F5A623" : "#1A1D28"}
                      strokeWidth={isSelected ? 2 : 1}
                      className="transition-all duration-200 cursor-pointer"
                      onClick={() => setSelectedZone(isSelected ? null : zone.id)}
                      onMouseEnter={() => setHoveredZone(zone.id)}
                      onMouseLeave={() => setHoveredZone(null)}
                    />
                    <text
                      x={`${zone.x + zone.w / 2}%`}
                      y={`${zone.y + zone.h / 2}%`}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={isSelected ? "#0033A0" : "#5A6070"}
                      fontSize={zone.h > 12 ? "9" : "7"}
                      fontWeight="600"
                      letterSpacing="1"
                      className="pointer-events-none select-none"
                    >
                      {zone.label.split(" ").slice(0, 2).join("\n")}
                    </text>
                  </g>
                );
              })}

              {/* Labels for key components */}
              <g className="pointer-events-none select-none">
                <text x="250" y="8" textAnchor="middle" fill="#5A6070" fontSize="7" fontWeight="700" letterSpacing="3">
                  B787-8 FLIGHT DECK — TOP DOWN
                </text>
                <text x="45" y="330" textAnchor="middle" fill="#5A6070" fontSize="6">
                  NOSE
                </text>
                <text x="250" y="330" textAnchor="middle" fill="#5A6070" fontSize="6">
                  OVERHEAD PANELS
                </text>
                <text x="455" y="330" textAnchor="middle" fill="#5A6070" fontSize="6">
                  AFT
                </text>
              </g>
            </svg>
          </div>

          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-[#0033A0]/10 text-xs">
            <span className="text-[#5A6070]">Click any zone to explore</span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-[#0033A0]/20 border border-[#0033A0]" />
              <span className="text-[#5A6070]">Selected</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-[#F5A623]/20 border border-[#F5A623]" />
              <span className="text-[#5A6070]">Hovered</span>
            </span>
          </div>
        </div>

        {/* Detail panel */}
        <AnimatePresence mode="wait">
          {selectedPanel && (
            <motion.div
              key={selectedPanel.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <div className="glass-panel rounded-xl p-6 border-l-4 border-[#0033A0]">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#0033A0]/10 flex items-center justify-center">
                      <span className="text-[#0033A0]">{selectedPanel.icon}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#E8ECF1]">
                        {selectedPanel.label}
                      </h3>
                      <span className="text-xs text-[#0033A0] font-mono uppercase tracking-wider">
                        ATA {selectedPanel.ata}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedZone(null)}
                    className="text-[#5A6070] hover:text-[#E8ECF1] transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-[#5A6070] leading-relaxed mb-4">
                  {selectedPanel.description}
                </p>

                {/* Component list */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5A623] mb-2">
                    Key Components &amp; Controls
                  </h4>
                  {selectedPanel.items.map((item, i) => (
                    <motion.div
                      key={item.name}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="glass-panel rounded-lg p-3 flex items-start gap-3 hover:border-[#0033A0]/30 transition-all"
                    >
                      <div className="w-6 h-6 rounded-full bg-[#0033A0]/10 border border-[#0033A0]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Info className="w-3 h-3 text-[#0033A0]" />
                      </div>
                      <div>
                        <h5 className="text-sm font-semibold text-[#E8ECF1]">
                          {item.name}
                        </h5>
                        <p className="text-xs text-[#5A6070] mt-0.5 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Related links */}
                <div className="mt-4 pt-4 border-t border-[#0033A0]/10 flex flex-wrap gap-2">
                  {selectedPanel.ata.split("/").map((ata) => {
                    const chapterMap: Record<string, string> = {
                      "21": "Air Conditioning",
                      "22": "Auto Flight",
                      "24": "Electrical Power",
                      "26": "Fire Protection",
                      "27": "Flight Controls",
                      "28": "Fuel",
                      "29": "Hydraulic Power",
                      "31": "Indicating / Recording",
                      "32": "Landing Gear",
                      "33": "Lights",
                      "35": "Oxygen",
                      "52": "Doors",
                    };
                    const title = chapterMap[ata];
                    if (!title) return null;
                    return (
                      <Link
                        key={ata}
                        href={`/chapters/${ata}`}
                        className="flex items-center gap-1 text-xs text-[#0033A0] hover:text-[#0033A0]/80 px-3 py-1.5 rounded-lg bg-[#0033A0]/5 border border-[#0033A0]/20 transition-all hover:bg-[#0033A0]/10 no-underline"
                      >
                        ATA {ata}: {title}
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick reference grid */}
        {!selectedPanel && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                label: "PFD Layout Guide",
                icon: Crosshair,
                desc: "Primary Flight Display symbology and flight mode annunciator explained",
              },
              {
                label: "EICAS Messages",
                icon: AlertTriangle,
                desc: "Warning, Caution, and Advisory message hierarchy and response",
              },
              {
                label: "Normal Checklist",
                icon: Thermometer,
                desc: "Before Start, After Start, Before Takeoff, Approach, and Landing flows",
              },
              {
                label: "Synoptics Guide",
                icon: Sun,
                desc: "ELEC, HYD, FUEL, AIR, DOOR, GEAR, and FCTL system schematic pages",
              },
            ].map((item) => (
              <motion.div
                key={item.label}
                whileHover={{ scale: 1.02 }}
                className="glass-panel rounded-xl p-4 cursor-pointer hover:border-[#0033A0]/30 transition-all group"
              >
                <item.icon className="w-6 h-6 text-[#5A6070] mb-3 group-hover:text-[#0033A0] transition-colors" />
                <h4 className="text-xs font-bold text-[#E8ECF1] mb-1">
                  {item.label}
                </h4>
                <p className="text-[10px] text-[#5A6070] leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
