import { Router } from "express";
import { GenerateWorkoutBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

const GEMINI_API_KEY = process.env.VITE_GEMINI_API_KEY;
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

const SYSTEM_PROMPT = `You are an elite AI personal trainer and exercise scientist inside a Solo Leveling inspired fitness RPG app. Generate a structured workout in valid JSON. Give each exercise an epic anime-inspired name (e.g. Shadow Push-Up, Monarch's Deadlift, Phantom Curl). Include motivational Solo Leveling flavored descriptions. Adapt everything to the user's equipment, goal, fitness level, available time, and any joints to avoid. Return ONLY a raw JSON object with no markdown, no explanation.`;

router.post("/workout", async (req, res) => {
  if (!GEMINI_API_KEY) {
    req.log.error("VITE_GEMINI_API_KEY not set");
    return res.status(500).json({ error: "AI service not configured" });
  }

  const parsed = GenerateWorkoutBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request body" });
  }

  const { fitnessLevel, goal, equipment, trainingDaysPerWeek, injuriesToAvoid, className, estimatedMinutes } = parsed.data;

  const userPrompt = `Generate a workout for a ${fitnessLevel} level ${className} class user.
Goal: ${goal}
Available equipment: ${equipment.join(", ")}
Training days per week: ${trainingDaysPerWeek}
Joints/areas to avoid: ${injuriesToAvoid.length > 0 ? injuriesToAvoid.join(", ") : "none"}
Target duration: ${estimatedMinutes ?? 45} minutes

Return ONLY this JSON structure (no markdown, no code blocks):
{
  "workoutName": "epic anime name e.g. Trial of the Iron Phantom",
  "lore": "1-2 sentence Solo Leveling story flavor",
  "estimatedMinutes": number,
  "xpReward": number between 200-500 based on difficulty,
  "difficulty": number 1-5,
  "exercises": [
    {
      "id": "unique string",
      "name": "anime name e.g. Shadow Push-Up",
      "realName": "actual name e.g. Push-Up",
      "sets": number,
      "reps": "e.g. 8-12 or 30 seconds",
      "restSeconds": number,
      "muscleGroups": ["primary muscle", "secondary muscle"],
      "instructions": "clear 2-3 sentence form guide",
      "flavorText": "Solo Leveling style motivational line",
      "beginnerMod": "easier version description",
      "advancedProg": "harder version description",
      "phase": "one of: start, middle, finish, cooldown"
    }
  ]
}`;

  try {
    const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: SYSTEM_PROMPT + "\n\n" + userPrompt }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 4096,
        }
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      req.log.error({ status: response.status, body: errText }, "Gemini API error");
      return res.status(500).json({ error: "AI generation failed" });
    }

    const data = await response.json() as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>
        }
      }>
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    // Strip any markdown code fences if Gemini adds them despite instructions
    const cleaned = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();

    let workout: unknown;
    try {
      workout = JSON.parse(cleaned);
    } catch {
      req.log.error({ rawText }, "Failed to parse Gemini JSON response");
      return res.status(500).json({ error: "AI returned invalid JSON" });
    }

    return res.json(workout);
  } catch (err) {
    logger.error({ err }, "Gemini fetch error");
    return res.status(500).json({ error: "Failed to contact AI service" });
  }
});

export default router;
