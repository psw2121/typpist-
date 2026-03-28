import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// Simple in-memory rate limiter fallback
const rateLimitMap = new Map<string, { count: number; timestamp: number }>();
const RATELIMIT_WINDOW_MS = 60000; // 1 minute
const RATELIMIT_MAX_REQS = 5;

const analyzeSchema = z.object({
  rawWpm: z.number(),
  netWpm: z.number(),
  accuracy: z.number(),
  durationMs: z.number()
});

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }: { name: string, value: string, options: any }) => cookieStore.set(name, value, options))
            } catch {}
          }
        }
      }
    );

    // [FINDING #1] Auth Check
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    // [FINDING #2] Rate Limiting
    let rateLimited = false;
    const now = Date.now();
    const userLimits = rateLimitMap.get(user.id) || { count: 0, timestamp: now };
    if (now - userLimits.timestamp > RATELIMIT_WINDOW_MS) {
      userLimits.count = 1;
      userLimits.timestamp = now;
    } else {
      userLimits.count++;
      if (userLimits.count > RATELIMIT_MAX_REQS) rateLimited = true;
    }
    rateLimitMap.set(user.id, userLimits);

    if (rateLimited) {
      return new Response("Rate limited. Too many AI requests. Try again in 60s", { status: 429 });
    }

    // [FINDING #3] Zod Schema Validation
    const jsonBody = await req.json();
    const parsed = analyzeSchema.safeParse(jsonBody);

    if (!parsed.success) {
      return new Response("Bad Request: Invalid schema payload", { status: 400 });
    }

    const data = parsed.data;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      let tip = `Great job hitting ${data.netWpm} WPM! `;
      if (data.accuracy < 94) {
        tip += "Your accuracy dropped a bit. Try slowing down slightly to build muscle memory before speeding up again.";
      } else if (data.netWpm > 100) {
        tip += "You have excellent speed. Focus on maintaining a consistent rhythm and looking ahead at the next word.";
      } else {
        tip += "Keep practicing daily! Consistency is the key to breaking through speed plateaus.";
      }
      return NextResponse.json({ tip });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are a professional typing coach. The user just completed a typing test. 
Stats:
- Raw WPM: ${data.rawWpm}
- Net WPM: ${data.netWpm}
- Accuracy: ${data.accuracy}%
- Duration: ${data.durationMs / 1000}s

Give a concise, single-sentence actionable tip to help them improve. Speak directly to them. No markdown.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return NextResponse.json({ tip: response.text });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({ tip: "Keep your hands relaxed and maintain a steady rhythm across the home row." });
  }
}
