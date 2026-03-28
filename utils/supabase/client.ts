import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

export async function saveMatchResult(result: any) {
  if (!supabase) {
    console.warn("Supabase not connected. Saving locally for MVP.");
    // Browser local storage fallback
    if (typeof window !== "undefined") {
      const history = JSON.parse(localStorage.getItem("match_history") || "[]");
      history.push({ ...result, created_at: new Date().toISOString() });
      localStorage.setItem("match_history", JSON.stringify(history));
    }
    return;
  }

  // If connected to Supabase
  const { error } = await supabase.from("matches").insert([{
     wpm: result.netWpm,
     accuracy: result.accuracy,
     duration_ms: result.durationMs,
     created_at: new Date().toISOString()
  }]);

  if (error) {
    console.error("Error saving match:", error);
  }
}
