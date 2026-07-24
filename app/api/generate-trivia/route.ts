import OpenAI from "openai";
import { getQuestions } from "@/lib/questionBank";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  let topic = "World Cup";
  let difficulty = "easy";
  let count = 5;
  
  try {
    const body = await request.json();
    topic = body.topic || topic;
    difficulty = body.difficulty || difficulty;
    count = body.count || count;
    console.log("Generating trivia:", { topic, difficulty, count });

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a soccer trivia expert. Generate questions in valid JSON format only. All questions should reference 2026 as the current year."
        },
        {
          role: "user",
          content: `Generate exactly ${count} soccer trivia questions about "${topic}" at ${difficulty} difficulty level. Treat 2026 as the current year.

Return ONLY a valid JSON array with this exact structure, no additional text or markdown:
[
  {
    "question": "The trivia question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "The correct option text",
    "explanation": "Brief explanation of the answer"
  }
]

Rules:
- ALL questions must be specifically about: ${topic}
- Difficulty level: ${difficulty}
- Each question must have exactly 4 options
- The correctAnswer must match one of the options exactly
- Include a brief explanation for each answer
- Reference 2026 as the current year where applicable`
        }
      ],
      temperature: 0.8,
      max_tokens: 2000,
    });

    const content = response.choices[0].message.content || "";
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    
    if (jsonMatch) {
      const questions = JSON.parse(jsonMatch[0]);
      return Response.json({ questions, source: "ai" });
    }

    throw new Error("Invalid response format");
  } catch (error) {
    console.error("AI generation failed:", error);
    
    // Fallback to question bank
    const questions = getQuestions(topic, difficulty, count);
    return Response.json({ questions, source: "fallback" });
  }
}
