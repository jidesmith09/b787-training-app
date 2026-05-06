const fs = require("fs");
const path = require("path");
const https = require("https");

const API_KEY = "sk-9aa8d7cd35f24923b4d5178e27e9519f";
const PDF_DIR = path.join(__dirname, "extracted_pdfs");
const CONTENT_DIR = path.join(__dirname, "..", "src", "content", "chapters");
const ALREADY_DONE = new Set(["21","22","23","24","25","26","27","28","29","30","31","32","33","34","35","38","42","44","45","46","47","49","50","51","52","53","54","55","56","57","G70"]);

function callDeepSeek(prompt, maxTokens = 3500) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "B787 type training instructor. Be accurate and concise." },
        { role: "user", content: prompt },
      ],
      max_tokens: maxTokens,
      temperature: 0.3,
    });
    const req = https.request({
      hostname: "api.deepseek.com", path: "/v1/chat/completions", method: "POST",
      headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
      timeout: 180000,
    }, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          const j = JSON.parse(data);
          if (j.choices) resolve(j.choices[0].message.content);
          else reject(new Error(`API: ${data.slice(0, 200)}`));
        } catch (e) { reject(e); }
      });
    });
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

function tryParseJSON(text) {
  const m = text.match(/\[\s*\{.*?\}\s*\]/s) || text.match(/\[.*?\]/s);
  if (m) {
    try { return JSON.parse(m[0]); } catch {
      let s = m[0], depth = 0, end = 0;
      for (let i = 0; i < s.length; i++) {
        if (s[i] === "[") depth++;
        else if (s[i] === "]") depth--;
        if (depth === 0) { end = i + 1; break; }
      }
      if (end) try { return JSON.parse(s.slice(0, end)); } catch {}
    }
  }
  return null;
}

const TITLES = {
  "00-20":"General / Introduction",
  "22":"Auto Flight","23":"Communications","25":"Equipment / Furnishings",
  "26":"Fire Protection","30":"Ice & Rain Protection","31":"Indicating / Recording",
  "33":"Lights","34":"Navigation","35":"Oxygen","38":"Water / Waste",
  "42":"Integrated Modular Avionics","44":"Cabin Systems","45":"Central Maintenance",
  "46":"Information Systems","47":"Inert Gas System","49":"APU",
  "50":"Cargo Compartments","51":"Standard Practices - Structures","52":"Doors",
  "53":"Fuselage","54":"Nacelles / Pylons","55":"Stabilizers","56":"Windows",
  "57":"Wings","G70":"GEnx Engine - General","G71":"GEnx Engine - Power Plant",
  "G72":"GEnx Engine - Engine","G73":"GEnx Engine - Fuel & Control",
  "G74":"GEnx Engine - Ignition","G75":"GEnx Engine - Air",
  "G76":"GEnx Engine - Engine Controls","G77":"GEnx Engine - Indication",
  "G78":"GEnx Engine - Exhaust","G79":"GEnx Engine - Oil","G80":"GEnx Engine - Starting",
};

function getCat(ata) {
  if (ata.startsWith("G")) return "Powerplant";
  if (ata === "00-20") return "General";
  return {
    "22":"Avionics","23":"Avionics","25":"Airframe Systems","26":"Airframe Systems",
    "30":"Airframe Systems","31":"Avionics","33":"Airframe Systems","34":"Avionics",
    "35":"Airframe Systems","38":"Airframe Systems","42":"Avionics","44":"Airframe Systems",
    "45":"Avionics","46":"Avionics","47":"Airframe Systems","49":"Powerplant",
    "50":"Airframe Systems","51":"Structures","52":"Airframe Systems","53":"Structures",
    "54":"Structures","55":"Structures","56":"Structures","57":"Structures",
  }[ata] || "General";
}

async function processChapter(ata, title) {
  const pdfName = ata.startsWith("G") ? `ATA ${ata}.pdf` : `ATA ${ata}.pdf`;
  const altPdfName = `ATA ${ata} .pdf`;
  let pdfPath = path.join(PDF_DIR, pdfName);
  if (!fs.existsSync(pdfPath)) pdfPath = path.join(PDF_DIR, altPdfName);
  if (!fs.existsSync(pdfPath)) { console.log(`  PDF not found: ${pdfPath}`); return; }

  const pdfParse = require("pdf-parse");
  const buf = fs.readFileSync(pdfPath);
  console.log(`  PDF: ${(buf.length / 1024 / 1024).toFixed(1)} MB`);

  let data;
  try { data = await pdfParse(buf); } catch (e) {
    console.error(`  Parse error: ${e.message}`); return;
  }

  const pages = data.numpages;
  const text = data.text;
  console.log(`  ${pages} pages, ${text.length.toLocaleString()} chars`);

  // Chunk text
  const lines = text.split("\n").filter(l => l.trim().length > 2);
  const chunks = []; let cur = "";
  for (const l of lines) {
    if (cur.length + l.length > 10000 && cur) { chunks.push(cur.trim()); cur = l; }
    else cur += "\n" + l;
  }
  if (cur.trim()) chunks.push(cur.trim());
  
  const n = Math.min(8, chunks.length);
  const step = Math.max(1, Math.floor(chunks.length / n));
  const sel = [];
  for (let i = 0; i < chunks.length && sel.length < n; i += step) sel.push(chunks[i]);
  console.log(`  ${chunks.length} chunks, sampling ${sel.length}`);

  // Extract facts from each chunk
  const points = [];
  for (let i = 0; i < sel.length; i++) {
    try {
      const r = await callDeepSeek(
        `Extract key facts from B787 ATA ${ata} (${title}) training. Component names, functions, ops, specs, limitations, memory items.\n${sel[i].slice(0, 10000)}`, 2500);
      points.push(r);
      process.stdout.write(`  Chunk ${i+1}/${sel.length} `);
      await sleep(200);
    } catch (e) { process.stdout.write(`  Chunk ${i+1} err `); }
  }
  console.log();

  const combined = points.join("\n\n");

  // Generate summary
  const summary = await callDeepSeek(
    `Training summary for B787 ATA ${ata} (${title}). HTML (<h3>,<p>,<ul>,<li>,<strong>). System overview, components, operation, specs, limitations, interactions. ~500-700 words.\n${combined.slice(0, 15000)}`, 3000);
  process.stdout.write(` S=${summary.length} `); await sleep(500);

  // Key points
  const kp = tryParseJSON(await callDeepSeek(
    `Exam key points for B787 ATA ${ata} (${title}). JSON: [{"title":"...","content":"..."},...]\n${combined.slice(0, 8000)}`, 1500));
  process.stdout.write(`K=${kp ? kp.length : 0} `); await sleep(300);

  // Flashcards  
  const fc = tryParseJSON(await callDeepSeek(
    `Flashcards for B787 ATA ${ata} (${title}). JSON: [{"id":"fc1","front":"...","back":"...","hint":"...","difficulty":"..."},...] (20 cards)\n${combined.slice(0, 8000)}`, 2500));
  process.stdout.write(`F=${fc ? fc.length : 0} `); await sleep(300);

  // Questions
  const qa = tryParseJSON(await callDeepSeek(
    `Exam questions for B787 ATA ${ata} (${title}). JSON: [{id,type,question,options,correctAnswer,explanation,difficulty,realWorldExample},...] (25 questions, 18 multichoice, 4 truefalse, 3 fillblank)\n${combined.slice(0, 8000)}`, 3500));
  process.stdout.write(`Q=${qa ? qa.length : 0} `); await sleep(300);

  // Troubleshooting
  const ts = tryParseJSON(await callDeepSeek(
    `Troubleshooting for B787 ATA ${ata} (${title}). JSON: [{symptom,eicasMessage,steps:[{action,expected,reference}]}] (3 scenarios)\n${combined.slice(0, 6000)}`, 2000));
  process.stdout.write(`T=${ts ? ts.length : 0} `); await sleep(300);

  // Limitations
  const lim = tryParseJSON(await callDeepSeek(
    `Numerical limitations for B787 ATA ${ata} (${title}). JSON: [{parameter,value,condition,unit}] (8-10 items)\n${combined.slice(0, 6000)}`, 1500));
  process.stdout.write(`L=${lim ? lim.length : 0}\n`);

  const result = {
    ata, title, pages, category: getCat(ata),
    summary, keyPoints: kp || [{ title: "Study Required", content: "Review chapter summary thoroughly." }],
    images: [], flashcards: fc || [], questions: qa || [],
    troubleshooting: { title: `ATA ${ata} Troubleshooting`, scenarios: ts || [] },
    limitations: lim || [],
  };

  const out = path.join(CONTENT_DIR, `${ata.replace("-", "_")}.json`);
  fs.writeFileSync(out, JSON.stringify(result, null, 2), "utf-8");
  console.log(`  >> Saved ${out}`);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function main() {
  // Process ALL remaining chapters
  const todo = [];
  for (const ata of Object.keys(TITLES)) {
    if (!ALREADY_DONE.has(ata)) todo.push({ ata, title: TITLES[ata] });
  }
  
  console.log(`Processing ${todo.length} chapters...\n`);
  
  for (const { ata, title } of todo) {
    console.log(`\n=== ATA ${ata}: ${title} ===`);
    try {
      await processChapter(ata, title);
      await sleep(1500);
    } catch (e) {
      console.error(`  FAILED: ${e.message}`);
    }
  }
  
  console.log("\nALL DONE!");
}

main().catch(console.error);
