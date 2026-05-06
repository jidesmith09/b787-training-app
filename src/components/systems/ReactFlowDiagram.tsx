"use client";

import { useCallback, useState, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type Connection,
  addEdge,
  Handle,
  Position,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface SystemDiagramProps {
  title: string;
  ata: string;
  systemType: "electrical" | "fuel" | "hydraulic" | "air" | "fire" | "flight_controls" | "landing_gear" | "powerplant" | "generic";
}

const SYSTEM_CONFIGS: Record<string, { nodes: Partial<Node>[]; edges: Partial<Edge>[] }> = {
  electrical: {
    nodes: [
      { id: "vsg1", position: { x: 60, y: 0 }, data: { label: "VFSG 1\n235V AC", type: "source" } },
      { id: "vsg2", position: { x: 340, y: 0 }, data: { label: "VFSG 2\n235V AC", type: "source" } },
      { id: "apug1", position: { x: 60, y: 100 }, data: { label: "APU Gen 1", type: "backup" } },
      { id: "apug2", position: { x: 340, y: 100 }, data: { label: "APU Gen 2", type: "backup" } },
      { id: "ext1", position: { x: 0, y: 50 }, data: { label: "EXT PWR L", type: "ground" } },
      { id: "ext2", position: { x: 440, y: 50 }, data: { label: "EXT PWR R", type: "ground" } },
      { id: "lbus", position: { x: 120, y: 200 }, data: { label: "L 235V AC Bus", type: "bus" } },
      { id: "rbus", position: { x: 280, y: 200 }, data: { label: "R 235V AC Bus", type: "bus" } },
      { id: "l115", position: { x: 60, y: 300 }, data: { label: "L 115V AC", type: "dist" } },
      { id: "r115", position: { x: 340, y: 300 }, data: { label: "R 115V AC", type: "dist" } },
      { id: "l28", position: { x: 60, y: 390 }, data: { label: "L 28V DC", type: "dist" } },
      { id: "r28", position: { x: 340, y: 390 }, data: { label: "R 28V DC", type: "dist" } },
      { id: "bat1", position: { x: 120, y: 470 }, data: { label: "Main Battery", type: "battery" } },
      { id: "bat2", position: { x: 280, y: 470 }, data: { label: "APU Battery", type: "battery" } },
      { id: "rat", position: { x: 200, y: 470 }, data: { label: "RAT\n235V AC", type: "emergency" } },
    ],
    edges: [
      { id: "e1", source: "vsg1", target: "lbus" },
      { id: "e2", source: "vsg2", target: "rbus" },
      { id: "e3", source: "apug1", target: "lbus" },
      { id: "e4", source: "apug2", target: "rbus" },
      { id: "e5", source: "ext1", target: "lbus" },
      { id: "e6", source: "ext2", target: "rbus" },
      { id: "e7", source: "lbus", target: "l115" },
      { id: "e8", source: "rbus", target: "r115" },
      { id: "e9", source: "lbus", target: "l28" },
      { id: "e10", source: "rbus", target: "r28" },
      { id: "e11", source: "lbus", target: "bat1" },
      { id: "e12", source: "rbus", target: "bat2" },
      { id: "e13", source: "rat", target: "lbus" },
      { id: "e14", source: "rat", target: "rbus" },
    ],
  },
  fuel: {
    nodes: [
      { id: "ltank", position: { x: 0, y: 100 }, data: { label: "Left Main Tank\n~38,000 L", type: "source" } },
      { id: "ctank", position: { x: 200, y: 0 }, data: { label: "Center Tank\n~50,000 L", type: "source" } },
      { id: "rtank", position: { x: 400, y: 100 }, data: { label: "Right Main Tank\n~38,000 L", type: "source" } },
      { id: "lpump", position: { x: 80, y: 220 }, data: { label: "L Fwd Pump\nL Aft Pump", type: "pump" } },
      { id: "cpump", position: { x: 200, y: 180 }, data: { label: "Ctr L Pump\nCtr R Pump", type: "pump" } },
      { id: "rpump", position: { x: 320, y: 220 }, data: { label: "R Fwd Pump\nR Aft Pump", type: "pump" } },
      { id: "leng", position: { x: 100, y: 340 }, data: { label: "L Engine\nGEnx-1B", type: "engine" } },
      { id: "reng", position: { x: 300, y: 340 }, data: { label: "R Engine\nGEnx-1B", type: "engine" } },
      { id: "xfeed", position: { x: 200, y: 280 }, data: { label: "Crossfeed\nValve", type: "valve" } },
      { id: "apu", position: { x: 200, y: 400 }, data: { label: "APU\nFeed", type: "engine" } },
    ],
    edges: [
      { id: "f1", source: "ltank", target: "lpump" },
      { id: "f2", source: "ctank", target: "cpump" },
      { id: "f3", source: "rtank", target: "rpump" },
      { id: "f4", source: "lpump", target: "leng" },
      { id: "f5", source: "rpump", target: "reng" },
      { id: "f6", source: "lpump", target: "xfeed" },
      { id: "f7", source: "rpump", target: "xfeed" },
      { id: "f8", source: "cpump", target: "xfeed" },
      { id: "f9", source: "lpump", target: "apu" },
    ],
  },
  hydraulic: {
    nodes: [
      { id: "ledp1", position: { x: 0, y: 0 }, data: { label: "L EDP", type: "source" } },
      { id: "ledp2", position: { x: 0, y: 100 }, data: { label: "L DEMAND\nPump", type: "source" } },
      { id: "redp1", position: { x: 400, y: 0 }, data: { label: "R EDP", type: "source" } },
      { id: "redp2", position: { x: 400, y: 100 }, data: { label: "R DEMAND\nPump", type: "source" } },
      { id: "cedp1", position: { x: 200, y: 0 }, data: { label: "Ctr EDP 1", type: "source" } },
      { id: "cedp2", position: { x: 200, y: 100 }, data: { label: "Ctr EDP 2", type: "source" } },
      { id: "lsys", position: { x: 0, y: 220 }, data: { label: "L System\n3000 PSI", type: "bus" } },
      { id: "csys", position: { x: 200, y: 220 }, data: { label: "C System\n3000 PSI", type: "bus" } },
      { id: "rsys", position: { x: 400, y: 220 }, data: { label: "R System\n3000 PSI", type: "bus" } },
      { id: "lcons", position: { x: 0, y: 340 }, data: { label: "L Flight\nControls", type: "dist" } },
      { id: "ccons", position: { x: 200, y: 340 }, data: { label: "Landing Gear\nNose Steering", type: "dist" } },
      { id: "rcons", position: { x: 400, y: 340 }, data: { label: "R Flight\nControls", type: "dist" } },
    ] as Partial<Node>[],
    edges: [
      { id: "h1", source: "ledp1", target: "lsys" },
      { id: "h2", source: "ledp2", target: "lsys" },
      { id: "h3", source: "cedp1", target: "csys" },
      { id: "h4", source: "cedp2", target: "csys" },
      { id: "h5", source: "redp1", target: "rsys" },
      { id: "h6", source: "redp2", target: "rsys" },
      { id: "h7", source: "lsys", target: "lcons" },
      { id: "h8", source: "csys", target: "ccons" },
      { id: "h9", source: "rsys", target: "rcons" },
    ],
  },
};

const NODE_STYLES: Record<string, string> = {
  source: "bg-[#0033A0]/15 border-[#0033A0] text-[#0033A0]",
  backup: "bg-[#F5A623]/10 border-[#F5A623] text-[#F5A623]",
  ground: "bg-[#00A86B]/10 border-[#00A86B] text-[#00A86B]",
  bus: "bg-[#0033A0]/10 border-[#0033A0]/50 text-[#E8ECF1]",
  dist: "bg-[#1A1D28] border-[#5A6070] text-[#C8CDD4]",
  battery: "bg-[#F5A623]/5 border-[#F5A623]/40 text-[#F5A623]",
  emergency: "bg-[#E53935]/10 border-[#E53935] text-[#E53935]",
  pump: "bg-[#1A1D28] border-[#00A86B]/40 text-[#E8ECF1]",
  engine: "bg-[#1A1D28] border-[#0033A0]/40 text-[#E8ECF1]",
  valve: "bg-[#1A1D28] border-[#F5A623]/50 text-[#F5A623]",
};

function SystemNode({ data }: { data: { label: string; type: string } }) {
  return (
    <div
      className={cn(
        "px-3 py-2 rounded-lg border-2 text-[10px] font-bold text-center leading-tight whitespace-pre-line min-w-[80px] shadow-lg",
        NODE_STYLES[data.type] || "bg-[#1A1D28] border-[#5A6070] text-[#C8CDD4]"
      )}
    >
      <Handle type="target" position={Position.Top} className="!bg-[#0033A0]" />
      {data.label}
      <Handle type="source" position={Position.Bottom} className="!bg-[#0033A0]" />
    </div>
  );
}

const nodeTypes = { systemNode: SystemNode };

export default function ReactFlowSystemDiagram({ title, ata, systemType }: SystemDiagramProps) {
  const config = SYSTEM_CONFIGS[systemType] || SYSTEM_CONFIGS.electrical;
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const initialNodes: Node[] = useMemo(
    () =>
      config.nodes.map((n) => ({
        ...n,
        type: "systemNode",
        className: cn(
          selectedNode === n.id ? "ring-2 ring-[#0033A0] scale-110 z-10" : "",
          "transition-all duration-200"
        ),
        style: { opacity: selectedNode && selectedNode !== n.id ? 0.4 : 1 },
      })) as Node[],
    [config.nodes, selectedNode]
  );

  const initialEdges: Edge[] = useMemo(
    () =>
      config.edges.map((e) => ({
        ...e,
        animated: true,
        style: {
          stroke: selectedNode
            ? e.source === selectedNode || e.target === selectedNode
              ? "#0033A0"
              : "#1A1D28"
            : "#252A36",
          strokeWidth: selectedNode && (e.source === selectedNode || e.target === selectedNode) ? 2 : 1,
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#0033A0" },
      })) as Edge[],
    [config.edges, selectedNode]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback((params: Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setSelectedNode(selectedNode === node.id ? null : node.id);
    },
    [selectedNode]
  );

  const nodeDetails: Record<string, string> = {
    vsg1: "Variable Frequency Starter Generator 1 — Left engine. Primary 235V AC power source.",
    vsg2: "Variable Frequency Starter Generator 2 — Right engine. Primary 235V AC power source.",
    apug1: "APU Starter/Generator 1 — Backup and ground power. 235V AC.",
    apug2: "APU Starter/Generator 2 — Backup and ground power. 235V AC.",
    ext1: "Left external power receptacle — Ground operations, 115V AC.",
    ext2: "Right external power receptacle — Ground operations, 115V AC.",
    lbus: "Left 235V AC Main Bus — Primary distribution for left-side aircraft systems.",
    rbus: "Right 235V AC Main Bus — Primary distribution for right-side aircraft systems.",
    l115: "Left 115V AC Bus — Powers galley, lighting, and utility systems.",
    r115: "Right 115V AC Bus — Powers galley, lighting, and utility systems.",
    l28: "Left 28V DC Bus — Powers avionics and flight control systems.",
    r28: "Right 28V DC Bus — Powers avionics and flight control systems.",
    bat1: "Main Battery — 28V Li-Ion. Backup DC power and APU start.",
    bat2: "APU Battery — 28V Li-Ion. Dedicated APU start battery.",
    rat: "Ram Air Turbine — Emergency power. Deploys automatically if all primary generation lost.",
  };

  return (
    <div className="space-y-3">
      <div className="glass-panel rounded-xl overflow-hidden" style={{ height: 520 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          attributionPosition="bottom-left"
          className="!bg-[#0A0E17]"
        >
          <Background color="#1A1D28" gap={16} />
          <Controls className="!bg-[#1A1D28] !border-[#0033A0]/20 !fill-[#5A6070]" />
          <MiniMap
            nodeColor="#0033A0"
            maskColor="rgba(10,14,23,0.8)"
            className="!bg-[#1A1D28] !border-[#0033A0]/20"
          />
        </ReactFlow>
      </div>
      <AnimatePresence>
        {selectedNode && nodeDetails[selectedNode] && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-panel rounded-xl p-4 border-l-4 border-[#0033A0]"
          >
            <p className="text-sm text-[#C8CDD4]">
              <strong className="text-[#0033A0]">{selectedNode.toUpperCase()}</strong>: {nodeDetails[selectedNode]}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="text-[10px] text-[#5A6070] text-center">
        Drag to pan • Scroll to zoom • Click nodes for details • Drag handles to connect
      </p>
    </div>
  );
}
