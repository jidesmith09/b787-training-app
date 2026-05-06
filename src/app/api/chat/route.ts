export async function POST(req: Request) {
  const { messages } = await req.json();
  
  const res = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: "Bearer sk-9aa8d7cd35f24923b4d5178e27e9519f",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content:
            "You are an expert B787 type training instructor. You have comprehensive knowledge of all 42 ATA chapters for the Boeing 787-8/9/10 (GEnx). Answer questions accurately and concisely, citing specific systems, components, limitations, and ATA references. Use technical terminology but explain concepts clearly. When discussing limitations, give exact values. Keep responses under 300 words.",
        },
        ...messages,
      ],
      max_tokens: 600,
      temperature: 0.3,
    }),
  });

  const data = await res.json();
  return Response.json({ reply: data.choices?.[0]?.message?.content || "Sorry, try again." });
}
