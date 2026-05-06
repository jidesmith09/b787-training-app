import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getAtaLabel(ata: string): string {
  const labels: Record<string, string> = {
    "00-20": "General / Introduction",
    "21": "Air Conditioning",
    "22": "Auto Flight",
    "23": "Communications",
    "24": "Electrical Power",
    "25": "Equipment / Furnishings",
    "26": "Fire Protection",
    "27": "Flight Controls",
    "28": "Fuel",
    "29": "Hydraulic Power",
    "30": "Ice & Rain Protection",
    "31": "Indicating / Recording",
    "32": "Landing Gear",
    "33": "Lights",
    "34": "Navigation",
    "35": "Oxygen",
    "38": "Water / Waste",
    "42": "Integrated Modular Avionics",
    "44": "Cabin Systems",
    "45": "Central Maintenance",
    "46": "Information Systems",
    "47": "Inert Gas System",
    "49": "APU",
    "50": "Cargo Compartments",
    "51": "Standard Practices - Structures",
    "52": "Doors",
    "53": "Fuselage",
    "54": "Nacelles / Pylons",
    "55": "Stabilizers",
    "56": "Windows",
    "57": "Wings",
    "G70": "GEnx Engine - General",
    "G71": "GEnx Engine - Power Plant",
    "G72": "GEnx Engine - Engine",
    "G73": "GEnx Engine - Fuel & Control",
    "G74": "GEnx Engine - Ignition",
    "G75": "GEnx Engine - Air",
    "G76": "GEnx Engine - Engine Controls",
    "G77": "GEnx Engine - Indication",
    "G78": "GEnx Engine - Exhaust",
    "G79": "GEnx Engine - Oil",
    "G80": "GEnx Engine - Starting",
  };
  return labels[ata] || `ATA ${ata}`;
}

export function getAtaCategory(ata: string): string {
  const cat: Record<string, string> = {
    "21": "Airframe Systems",
    "22": "Avionics",
    "23": "Avionics",
    "24": "Electrical",
    "25": "Airframe Systems",
    "26": "Airframe Systems",
    "27": "Flight Controls",
    "28": "Airframe Systems",
    "29": "Airframe Systems",
    "30": "Airframe Systems",
    "31": "Avionics",
    "32": "Airframe Systems",
    "33": "Airframe Systems",
    "34": "Avionics",
    "35": "Airframe Systems",
    "36": "Airframe Systems",
    "38": "Airframe Systems",
    "42": "Avionics",
    "44": "Airframe Systems",
    "45": "Avionics",
    "46": "Avionics",
    "47": "Airframe Systems",
    "49": "Powerplant",
    "50": "Airframe Systems",
    "51": "Structures",
    "52": "Airframe Systems",
    "53": "Structures",
    "54": "Structures",
    "55": "Structures",
    "56": "Structures",
    "57": "Structures",
  };
  if (ata.startsWith("G")) return "Powerplant";
  return cat[ata] || "General";
}
