const fs = require("fs");
const path = require("path");
const https = require("https");

const API_KEY = "sk-9aa8d7cd35f24923b4d5178e27e9519f";
const CHAPTERS_DIR = path.join(__dirname, "..", "src", "content", "chapters");

function callDeepSeek(prompt, maxTokens = 3500) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model: "deepseek-chat",
      messages: [{role:"system",content:"You are a B787 type training expert. Generate accurate, exam-quality content."},{role:"user",content:prompt}],
      max_tokens: maxTokens, temperature: 0.5
    });
    const req = https.request({
      hostname:"api.deepseek.com", path:"/v1/chat/completions", method:"POST",
      headers:{Authorization:"Bearer "+API_KEY,"Content-Type":"application/json"}, timeout:180000
    }, res => { let d=""; res.on("data",c=>d+=c); res.on("end",()=>{
      try { const j=JSON.parse(d); resolve(j.choices?j.choices[0].message.content:""); } catch(e) { reject(e); }
    });});
    req.on("error",reject); req.write(body); req.end();
  });
}

function tryJSON(text) {
  const m = text.match(/\[\s*\{.*?\}\s*\]/s) || text.match(/\[.*?\]/s);
  if (m) { try { return JSON.parse(m[0]); } catch { return null; } }
  return null;
}

async function researchAndGenerate(ata, title) {
  console.log(`\n=== ATA ${ata}: ${title} ===`);
  
  // Research prompt - simulate deep web research
  const research = await callDeepSeek(
    `You are researching B787 ATA ${ata} (${title}) for a type rating exam question bank. Based on your training knowledge, list:
1. 10 critical facts every B787 pilot/AME must memorize
2. 5 common system failure scenarios and their EICAS indications
3. 8 key numerical values/limitations
4. 5 common interview questions asked during B787 type rating oral exams
5. 3 real-world incident/occurrence examples related to this system

Be specific with values when possible.`, 3000);
  console.log(`  Research: ${research.length} chars`);
  await new Promise(r=>setTimeout(r,500));

  // Generate 30 more questions
  const qa = tryJSON(await callDeepSeek(
    `Create 30 additional exam questions for B787 ATA ${ata} (${title}). Types: 22 multiple_choice, 5 true_false, 3 fill_blank. 
Each: {id, type, question, options(array), correctAnswer, explanation, difficulty, realWorldExample}.
Mix easy/medium/hard. Include some tricky questions. Focus on practical scenarios, system failures, and memory items.

Research context: ${research.slice(0, 2000)}`, 4000));
  
  const count = qa ? qa.length : 0;
  console.log(`  Questions generated: ${count}`);
  
  // Generate 15 more flashcards
  const fc = tryJSON(await callDeepSeek(
    `Create 15 additional flashcards for B787 ATA ${ata} (${title}). 
Each: {id, front, back, hint, difficulty}. Focus on oral exam questions and technical depth.
Research: ${research.slice(0, 1500)}
JSON array only.`, 2500));
  
  console.log(`  Flashcards: ${fc ? fc.length : 0}`);
  
  return { questions: qa || [], flashcards: fc || [] };
}

async function main() {
  const files = fs.readdirSync(CHAPTERS_DIR).filter(f => f.endsWith(".json"));
  console.log(`Processing ${files.length} chapters...`);
  
  for (const file of files) {
    const ata = file.replace(".json", "").replace("_", "-");
    const chapter = JSON.parse(fs.readFileSync(path.join(CHAPTERS_DIR, file), "utf-8"));
    
    if (chapter.questions && chapter.questions.length >= 25) {
      console.log(`ATA ${ata}: already has ${chapter.questions.length} questions — SKIP`);
      continue;
    }
    
    try {
      const result = await researchAndGenerate(ata, chapter.title);
      
      if (result.questions.length > 0) {
        const existingIds = new Set((chapter.questions || []).map(q => q.id));
        const newQuestions = result.questions.map((q, i) => ({
          ...q,
          id: `x${i+1}`
        })).filter(q => !existingIds.has(q.id));
        chapter.questions = [...(chapter.questions || []), ...newQuestions];
      }
      
      if (result.flashcards.length > 0) {
        const existingIds = new Set((chapter.flashcards || []).map(f => f.id));
        const newCards = result.flashcards.map((f, i) => ({
          ...f,
          id: `fx${i+1}`
        })).filter(f => !existingIds.has(f.id));
        chapter.flashcards = [...(chapter.flashcards || []), ...newCards];
      }
      
      // Clear old image refs — we replaced with SVG illustrations
      chapter.images = [];
      
      fs.writeFileSync(path.join(CHAPTERS_DIR, file), JSON.stringify(chapter, null, 2));
      console.log(`  Saved: ${chapter.questions.length} questions, ${chapter.flashcards.length} flashcards`);
    } catch (e) {
      console.error(`  Error: ${e.message}`);
    }
    
    await new Promise(r=>setTimeout(r, 1000));
  }
  
  console.log("\nALL DONE!");
}

main().catch(console.error);
