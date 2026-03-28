import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Mock deterministic response if no API key is present
      // We still simulate the "analysis" based on their metrics.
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
