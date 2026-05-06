"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, CheckCircle, Info, Zap, Flame, Gauge, Wind, RotateCcw, Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface EicasMessage {
  id: string;
  message: string;
  category: "warning" | "caution" | "advisory" | "status";
  system: string;
  active: boolean;
  acknowledged: boolean;
}

interface EngineData {
  n1: number;
  n2: number;
  egt: number;
  ff: number;
  oilP: number;
  oilT: number;
  vib: number;
}

const DEFAULT_SCENARIOS = [
  {
    name: "Normal Cruise",
    description: "Both engines at cruise power. All systems normal.",
    leftEngine: { n1: 88.5, n2: 92.1, egt: 720, ff: 2450, oilP: 85, oilT: 105, vib: 0.8 },
    rightEngine: { n1: 88.7, n2: 92.3, egt: 718, ff: 2440, oilP: 86, oilT: 104, vib: 0.7 },
    messages: [],
    delay: 0,
  },
  {
    name: "Engine Start",
    description: "Engine start sequence with initial parameters.",
    leftEngine: { n1: 22.3, n2: 58.5, egt: 380, ff: 680, oilP: 25, oilT: 45, vib: 0.3 },
    rightEngine: { n1: 0, n2: 0, egt: 0, ff: 0, oilP: 0, oilT: 0, vib: 0 },
    messages: [],
    delay: 2000,
  },
  {
    name: "L GEN FAIL",
    description: "Left VFSG failure. Right generator carries all loads. RAT armed.",
    leftEngine: { n1: 88.5, n2: 92.1, egt: 720, ff: 2450, oilP: 85, oilT: 105, vib: 0.8 },
    rightEngine: { n1: 91.2, n2: 94.8, egt: 745, ff: 2580, oilP: 88, oilT: 108, vib: 0.9 },
    messages: [
      { id: "w1", message: "L GEN FAIL", category: "warning" as const, system: "ELEC", active: true, acknowledged: false },
      { id: "c1", message: "L AC BUS OFF", category: "caution" as const, system: "ELEC", active: true, acknowledged: false },
      { id: "a1", message: "RAT ARMED", category: "advisory" as const, system: "ELEC", active: true, acknowledged: false },
    ],
    delay: 3000,
  },
  {
    name: "ENG FIRE L",
    description: "Left engine fire detected. Execute QRH memory items.",
    leftEngine: { n1: 60.2, n2: 72.5, egt: 950, ff: 0, oilP: 15, oilT: 145, vib: 4.5 },
    rightEngine: { n1: 92.0, n2: 95.5, egt: 755, ff: 2600, oilP: 88, oilT: 110, vib: 0.8 },
    messages: [
      { id: "w2", message: "L ENG FIRE", category: "warning" as const, system: "ENG", active: true, acknowledged: false },
      { id: "c2", message: "L ENG SHUTDOWN", category: "caution" as const, system: "ENG", active: true, acknowledged: false },
      { id: "c3", message: "L BOTTLE DISCH", category: "caution" as const, system: "FIRE", active: true, acknowledged: false },
    ],
    delay: 5000,
  },
  {
    name: "HYD SYS C FAIL",
    description: "Center hydraulic system pressure loss. Affects landing gear and nose steering.",
    leftEngine: { n1: 88.5, n2: 92.0, egt: 720, ff: 2450, oilP: 85, oilT: 105, vib: 0.8 },
    rightEngine: { n1: 88.5, n2: 92.0, egt: 720, ff: 2450, oilP: 85, oilT: 105, vib: 0.8 },
    messages: [
      { id: "c4", message: "HYD SYS C PRESS", category: "caution" as const, system: "HYD", active: true, acknowledged: false },
      { id: "c5", message: "HYD C PUMP FAIL", category: "caution" as const, system: "HYD", active: true, acknowledged: false },
      { id: "a2", message: "GEAR ALT EXT", category: "advisory" as const, system: "GEAR", active: true, acknowledged: false },
    ],
    delay: 4000,
  },
];

const CATEGORY_CONFIG = {
  warning: { bg: "bg-[#E53935]", text: "text-[#E53935]", border: "border-[#E53935]", icon: AlertTriangle, prefix: "WARNING" },
  caution: { bg: "bg-[#F5A623]", text: "text-[#F5A623]", border: "border-[#F5A623]", icon: AlertTriangle, prefix: "CAUTION" },
  advisory: { bg: "bg-[#00A86B]", text: "text-[#00A86B]", border: "border-[#00A86B]", icon: Info, prefix: "ADVISORY" },
  status: { bg: "bg-[#5A6070]", text: "text-[#5A6070]", border: "border-[#5A6070]", icon: Info, prefix: "STATUS" },
};

function GaugeBar({ value, max, color, label, unit }: { value: number; max: number; color: string; label: string; unit: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[9px]">
        <span className="text-[#5A6070]">{label}</span>
        <span className={cn("font-mono font-bold", color)}>{value.toFixed(1)}{unit}</span>
      </div>
      <div className="h-2 bg-[#0A0E17] rounded-full overflow-hidden border border-[#1A1D28]">
        <motion.div
          className={cn("h-full rounded-full", color)}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export default function EicasSimulator() {
  const [scenarioIdx, setScenarioIdx] = useState<number | null>(null);
  const [messages, setMessages] = useState<EicasMessage[]>([]);
  const [leftEngine, setLeftEngine] = useState<EngineData>({ n1: 0, n2: 0, egt: 0, ff: 0, oilP: 0, oilT: 0, vib: 0 });
  const [rightEngine, setRightEngine] = useState<EngineData>({ n1: 0, n2: 0, egt: 0, ff: 0, oilP: 0, oilT: 0, vib: 0 });
  const [masterCaution, setMasterCaution] = useState(false);
  const [masterWarning, setMasterWarning] = useState(false);

  useEffect(() => {
    if (scenarioIdx === null) return;
    const scenario = DEFAULT_SCENARIOS[scenarioIdx];

    const timer = setTimeout(() => {
      setLeftEngine(scenario.leftEngine);
      setRightEngine(scenario.rightEngine);
      setMessages(scenario.messages);
      setMasterCaution(scenario.messages.some((m) => m.category === "caution"));
      setMasterWarning(scenario.messages.some((m) => m.category === "warning"));
    }, scenario.delay);

    return () => clearTimeout(timer);
  }, [scenarioIdx]);

  const acknowledgeMessage = useCallback(
    (id: string) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, acknowledged: true } : m
        )
      );
      setMasterWarning(false);
      setMasterCaution(false);
    },
    []
  );

  const reset = () => {
    setScenarioIdx(null);
    setMessages([]);
    setLeftEngine({ n1: 0, n2: 0, egt: 0, ff: 0, oilP: 0, oilT: 0, vib: 0 });
    setRightEngine({ n1: 0, n2: 0, egt: 0, ff: 0, oilP: 0, oilT: 0, vib: 0 });
    setMasterCaution(false);
    setMasterWarning(false);
  };

  const activeWarnings = messages.filter((m) => m.category === "warning" && m.active);
  const activeCautions = messages.filter((m) => m.category === "caution" && m.active);

  return (
    <div className="space-y-4">
      {/* EICAS Display Panel */}
      <div className="glass-panel rounded-xl p-6 bg-[#0A0E17] border-2 border-[#1A1D28]">
        {/* Display header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#1A1D28]">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold uppercase tracking-[3px] text-[#0033A0]">EICAS</span>
            <span className="h-4 w-px bg-[#1A1D28]" />
            <span className="text-[10px] text-[#5A6070] font-mono">ENGINE</span>
          </div>
          <div className="flex items-center gap-2">
            {masterWarning && (
              <motion.div
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="bg-[#E53935] text-white text-[10px] font-bold uppercase px-2 py-1 rounded"
              >
                MASTER WARNING
              </motion.div>
            )}
            {masterCaution && (
              <motion.div
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
                className="bg-[#F5A623] text-black text-[10px] font-bold uppercase px-2 py-1 rounded"
              >
                MASTER CAUTION
              </motion.div>
            )}
          </div>
        </div>

        {/* Engine data */}
        <div className="grid grid-cols-2 gap-8 mb-6">
          {/* Left Engine */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#E8ECF1]">Engine 1</span>
              <span className="text-[9px] text-[#00A86B] font-mono">{leftEngine.n1 > 0 ? "RUNNING" : "OFF"}</span>
            </div>
            <GaugeBar value={leftEngine.n1} max={105} color="bg-[#00A86B]" label="N1" unit="%" />
            <GaugeBar value={leftEngine.n2} max={105} color="bg-[#0033A0]" label="N2" unit="%" />
            <GaugeBar
              value={leftEngine.egt}
              max={1000}
              color={leftEngine.egt > 900 ? "bg-[#E53935]" : leftEngine.egt > 800 ? "bg-[#F5A623]" : "bg-[#00A86B]"}
              label="EGT"
              unit="°C"
            />
          </div>

          {/* Right Engine */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#E8ECF1]">Engine 2</span>
              <span className="text-[9px] text-[#00A86B] font-mono">{rightEngine.n1 > 0 ? "RUNNING" : "OFF"}</span>
            </div>
            <GaugeBar value={rightEngine.n1} max={105} color="bg-[#00A86B]" label="N1" unit="%" />
            <GaugeBar value={rightEngine.n2} max={105} color="bg-[#0033A0]" label="N2" unit="%" />
            <GaugeBar
              value={rightEngine.egt}
              max={1000}
              color={rightEngine.egt > 900 ? "bg-[#E53935]" : rightEngine.egt > 800 ? "bg-[#F5A623]" : "bg-[#00A86B]"}
              label="EGT"
              unit="°C"
            />
          </div>
        </div>

        {/* Secondary engine data */}
        <div className="grid grid-cols-4 gap-3 text-center mb-6 pt-3 border-t border-[#1A1D28]">
          {[
            { label: "FF", lv: leftEngine.ff, rv: rightEngine.ff, unit: "kg/h" },
            { label: "OIL P", lv: leftEngine.oilP, rv: rightEngine.oilP, unit: "psi" },
            { label: "OIL T", lv: leftEngine.oilT, rv: rightEngine.oilT, unit: "°C" },
            { label: "VIB", lv: leftEngine.vib, rv: rightEngine.vib, unit: "mil" },
          ].map((param) => (
            <div key={param.label}>
              <span className="text-[9px] text-[#5A6070] font-mono">{param.label}</span>
              <div className="text-xs font-mono text-[#E8ECF1] mt-0.5">{param.lv.toFixed(1)}</div>
              <div className="text-xs font-mono text-[#5A6070]">{param.rv.toFixed(1)}</div>
              <span className="text-[8px] text-[#5A6070]">{param.unit}</span>
            </div>
          ))}
        </div>

        {/* CAS Messages */}
        <div className="border-t border-[#1A1D28] pt-3">
          <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#5A6070] mb-2 block">
            Crew Alerting System (CAS)
          </span>
          {messages.length === 0 ? (
            <p className="text-xs text-[#00A86B] font-mono">NO MESSAGES — ALL SYSTEMS NORMAL</p>
          ) : (
            <div className="space-y-1">
              {messages
                .filter((m) => m.active)
                .sort((a, b) => {
                  const order = { warning: 0, caution: 1, advisory: 2, status: 3 };
                  return order[a.category] - order[b.category];
                })
                .map((msg) => {
                  const config = CATEGORY_CONFIG[msg.category];
                  const Icon = config.icon;
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={msg.acknowledged ? { opacity: 0.6 } : { opacity: [1, 0.5, 1] }}
                      transition={msg.acknowledged ? {} : { repeat: Infinity, duration: 1.5 }}
                      onClick={() => acknowledgeMessage(msg.id)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded cursor-pointer transition-all",
                        msg.acknowledged ? "bg-[#1A1D28]/50" : cn(config.bg + "/10", "hover:" + config.bg + "/20")
                      )}
                    >
                      <Icon className={cn("w-3.5 h-3.5", config.text)} />
                      <span className={cn("text-xs font-bold font-mono", config.text)}>{msg.message}</span>
                      <span className="text-[9px] text-[#5A6070] ml-auto">{msg.system}</span>
                      {!msg.acknowledged && (
                        <span className="text-[8px] text-[#5A6070]">CLICK TO ACK</span>
                      )}
                    </motion.div>
                  );
                })}
            </div>
          )}
        </div>
      </div>

      {/* Scenario selector */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-[#F5A623]" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#E8ECF1]">
            Training Scenarios
          </h3>
          {scenarioIdx !== null && (
            <button onClick={reset} className="ml-auto flex items-center gap-1 text-xs text-[#5A6070] hover:text-[#E8ECF1]">
              <RotateCcw className="w-3 h-3" />
              RESET
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {DEFAULT_SCENARIOS.map((scenario, i) => (
            <button
              key={i}
              onClick={() => {
                reset();
                setTimeout(() => setScenarioIdx(i), 100);
              }}
              className={cn(
                "glass-panel rounded-xl p-4 text-left transition-all hover:border-[#0033A0]/50 group",
                scenarioIdx === i && "border-[#0033A0]/50 bg-[#0033A0]/5"
              )}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-[#0033A0]/10 flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 text-[#0033A0]" />
                </div>
                <h4 className="text-xs font-bold text-[#E8ECF1] group-hover:text-[#0033A0] transition-colors">
                  {scenario.name}
                </h4>
              </div>
              <p className="text-[10px] text-[#5A6070] leading-relaxed">{scenario.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
