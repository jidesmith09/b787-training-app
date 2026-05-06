"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface DiagramNode {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  voltage?: string;
  detail: string;
  connections: string[];
  color: "blue" | "amber" | "green" | "gray";
}

const nodes: DiagramNode[] = [
  {
    id: "vsg1", label: "VFSG 1", x: 45, y: 10, width: 60, height: 28,
    voltage: "235V AC", detail: "Left Engine Generator. Variable Frequency Starter/Generator. Primary power source for left channel.",
    connections: ["l235bus"], color: "blue",
  },
  {
    id: "vsg2", label: "VFSG 2", x: 120, y: 10, width: 60, height: 28,
    voltage: "235V AC", detail: "Right Engine Generator. Variable Frequency Starter/Generator. Primary power source for right channel.",
    connections: ["r235bus"], color: "blue",
  },
  {
    id: "apug1", label: "APU G1", x: 45, y: 55, width: 55, height: 26,
    voltage: "235V AC", detail: "APU Starter/Generator 1. Backup/ground power source.",
    connections: ["l235bus"], color: "amber",
  },
  {
    id: "apug2", label: "APU G2", x: 125, y: 55, width: 55, height: 26,
    voltage: "235V AC", detail: "APU Starter/Generator 2. Backup/ground power source.",
    connections: ["r235bus"], color: "amber",
  },
  {
    id: "extpwr1", label: "EXT PWR L", x: 10, y: 38, width: 65, height: 24,
    voltage: "115V AC", detail: "Left external power receptacle for ground operations.",
    connections: ["l235bus"], color: "green",
  },
  {
    id: "extpwr2", label: "EXT PWR R", x: 160, y: 38, width: 65, height: 24,
    voltage: "115V AC", detail: "Right external power receptacle for ground operations.",
    connections: ["r235bus"], color: "green",
  },
  {
    id: "l235bus", label: "L 235V AC BUS", x: 50, y: 98, width: 70, height: 30,
    voltage: "235V AC", detail: "Left main 235V AC bus. Powers left-side systems. Fed by VFSG 1, APU G1, or External Power.",
    connections: ["l115bus", "l28bus", "lbattery"], color: "blue",
  },
  {
    id: "r235bus", label: "R 235V AC BUS", x: 135, y: 98, width: 70, height: 30,
    voltage: "235V AC", detail: "Right main 235V AC bus. Powers right-side systems. Fed by VFSG 2, APU G2, or External Power.",
    connections: ["r115bus", "r28bus", "rbattery"], color: "blue",
  },
  {
    id: "l115bus", label: "L 115V AC", x: 30, y: 145, width: 55, height: 24,
    voltage: "115V AC", detail: "Left 115V AC bus. Powers galley, lighting, and utility systems.",
    connections: ["l28bus"], color: "gray",
  },
  {
    id: "r115bus", label: "R 115V AC", x: 155, y: 145, width: 55, height: 24,
    voltage: "115V AC", detail: "Right 115V AC bus. Powers galley, lighting, and utility systems.",
    connections: ["r28bus"], color: "gray",
  },
  {
    id: "l28bus", label: "L 28V DC", x: 30, y: 190, width: 55, height: 24,
    voltage: "28V DC", detail: "Left 28V DC bus. Powers avionics, flight controls, and essential DC systems.",
    connections: ["lbattery"], color: "gray",
  },
  {
    id: "r28bus", label: "R 28V DC", x: 155, y: 190, width: 55, height: 24,
    voltage: "28V DC", detail: "Right 28V DC bus. Powers avionics, flight controls, and essential DC systems.",
    connections: ["rbattery"], color: "gray",
  },
  {
    id: "lbattery", label: "MAIN BATTERY", x: 30, y: 230, width: 65, height: 26,
    voltage: "28V DC", detail: "Main battery. 28V lithium-ion. Provides backup DC power and APU start capability.",
    connections: [], color: "amber",
  },
  {
    id: "rbattery", label: "APU BATTERY", x: 145, y: 230, width: 65, height: 26,
    voltage: "28V DC", detail: "APU battery. 28V lithium-ion. Dedicated battery for APU start and emergency power.",
    connections: [], color: "amber",
  },
  {
    id: "rat", label: "RAT", x: 100, y: 230, width: 50, height: 26,
    voltage: "235V AC", detail: "Ram Air Turbine. Deploys automatically if all primary generation is lost. Provides emergency AC and DC power.",
    connections: ["l235bus", "r235bus"], color: "amber",
  },
];

const connections = [
  { from: "vsg1", to: "l235bus" },
  { from: "vsg2", to: "r235bus" },
  { from: "apug1", to: "l235bus" },
  { from: "apug2", to: "r235bus" },
  { from: "extpwr1", to: "l235bus" },
  { from: "extpwr2", to: "r235bus" },
  { from: "l235bus", to: "l115bus" },
  { from: "r235bus", to: "r115bus" },
  { from: "l235bus", to: "l28bus" },
  { from: "r235bus", to: "r28bus" },
  { from: "l235bus", to: "lbattery" },
  { from: "r235bus", to: "rbattery" },
  { from: "rat", to: "l235bus" },
  { from: "rat", to: "r235bus" },
];

export default function ElexSystemDiagram() {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [showAllDetails, setShowAllDetails] = useState(false);

  const selectedNodeData = nodes.find((n) => n.id === selectedNode);

  return (
    <div className="space-y-4">
      <div className="glass-panel rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-[#E8ECF1] uppercase tracking-wider">
            Electrical Power Distribution
          </h3>
          <button
            onClick={() => setShowAllDetails(!showAllDetails)}
            className="text-xs text-[#5A6070] hover:text-[#0033A0] transition-colors uppercase tracking-wider"
          >
            {showAllDetails ? "HIDE DETAILS" : "SHOW ALL DETAILS"}
          </button>
        </div>

        {/* SVG Diagram */}
        <div className="relative w-full" style={{ minHeight: "280px" }}>
          <svg viewBox="0 0 240 270" className="w-full h-auto">
            {/* Connection lines */}
            {connections.map((conn) => {
              const from = nodes.find((n) => n.id === conn.from);
              const to = nodes.find((n) => n.id === conn.to);
              if (!from || !to) return null;
              const x1 = from.x + from.width / 2;
              const y1 = from.y + from.height;
              const x2 = to.x + to.width / 2;
              const y2 = to.y;
              const isHighlighted =
                selectedNode === conn.from || selectedNode === conn.to;
              return (
                <line
                  key={`${conn.from}-${conn.to}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isHighlighted ? "#0033A0" : "#252A36"}
                  strokeWidth={isHighlighted ? 2 : 1}
                  className="transition-all duration-200"
                />
              );
            })}
          </svg>

          {/* Clickable nodes overlay */}
          <div className="absolute inset-0">
            {nodes.map((node) => {
              const left = `${(node.x / 240) * 100}%`;
              const top = `${(node.y / 270) * 100}%`;
              const w = `${(node.width / 240) * 100}%`;
              const colorMap = {
                blue: "border-[#0033A0] bg-[#0033A0]/15",
                amber: "border-[#F5A623] bg-[#F5A623]/10",
                green: "border-[#00A86B] bg-[#00A86B]/10",
                gray: "border-[#5A6070] bg-[#1A1D28]",
              };
              const textMap = {
                blue: "text-[#0033A0]",
                amber: "text-[#F5A623]",
                green: "text-[#00A86B]",
                gray: "text-[#5A6070]",
              };
              const isSelected = selectedNode === node.id;
              return (
                <button
                  key={node.id}
                  onClick={() =>
                    setSelectedNode(isSelected ? null : node.id)
                  }
                  className={cn(
                    "absolute border rounded-md text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer",
                    colorMap[node.color],
                    isSelected ? "ring-2 ring-[#0033A0] scale-110 z-10" : "hover:scale-105"
                  )}
                  style={{
                    left,
                    top,
                    width: w,
                    height: "auto",
                    padding: "4px 6px",
                    transform: "translate(-50%, -50%)",
                  }}
                  title={node.label}
                >
                  <span className={cn(textMap[node.color])}>
                    {node.label}
                  </span>
                  {node.voltage && (
                    <span className="block text-[8px] text-[#5A6070] mt-0.5">
                      {node.voltage}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-[#0033A0]/10 text-xs">
          <span className="text-[#5A6070]">Click any component to learn about it</span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-[#0033A0]/20 border border-[#0033A0]" />
            <span className="text-[#5A6070]">Primary</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-[#F5A623]/10 border border-[#F5A623]" />
            <span className="text-[#5A6070]">Backup</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-[#00A86B]/10 border border-[#00A86B]" />
            <span className="text-[#5A6070]">Ground</span>
          </span>
        </div>
      </div>

      {/* Detail panel */}
      {selectedNodeData && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="glass-panel rounded-xl p-5 border-l-4 border-[#0033A0]"
        >
          <h4 className="text-sm font-bold text-[#E8ECF1] mb-1">
            {selectedNodeData.label}
          </h4>
          <p className="text-sm text-[#5A6070] leading-relaxed">
            {selectedNodeData.detail}
          </p>
          {selectedNodeData.connections.length > 0 && (
            <p className="text-xs text-[#0033A0] mt-2">
              Connected to: {selectedNodeData.connections.map((c) => {
                const n = nodes.find((nn) => nn.id === c);
                return n ? n.label : c;
              }).join(", ")}
            </p>
          )}
        </motion.div>
      )}

      {/* Show all details */}
      {showAllDetails && (
        <div className="space-y-2">
          {nodes.map((node) => (
            <div
              key={node.id}
              className="glass-panel rounded-lg p-3 text-xs flex items-start gap-3"
            >
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded font-bold uppercase tracking-wider flex-shrink-0 text-[10px]",
                  node.color === "blue"
                    ? "bg-[#0033A0]/10 text-[#0033A0]"
                    : node.color === "amber"
                    ? "bg-[#F5A623]/10 text-[#F5A623]"
                    : node.color === "green"
                    ? "bg-[#00A86B]/10 text-[#00A86B]"
                    : "bg-[#1A1D28] text-[#5A6070]"
                )}
              >
                {node.label}
              </span>
              <span className="text-[#5A6070]">{node.detail}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
