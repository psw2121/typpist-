import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

export async function saveMatchResult(result: any) {
  if (typeof window !== "undefined" && result.keyStats) {
    const existingStats = JSON.parse(localStorage.getItem("global_key_stats") || "{}");
    for (const [key, stats] of Object.entries(result.keyStats) as [string, { correct: number, errors: number }][]) {
      const upperKey = key.toUpperCase();
      if (!existingStats[upperKey]) existingStats[upperKey] = { correct: 0, errors: 0 };
      existingStats[upperKey].correct += (stats as any).correct;
      existingStats[upperKey].errors += (stats as any).errors;
    }
    localStorage.setItem("global_key_stats", JSON.stringify(existingStats));
  }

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

  // If connected to Supabase, check if we are authenticated
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    // If guest but supabase connected, save to local match history to avoid 401 Unauthorized API error
    if (typeof window !== "undefined") {
      const history = JSON.parse(localStorage.getItem("match_history") || "[]");
      history.push({ ...result, created_at: new Date().toISOString() });
      localStorage.setItem("match_history", JSON.stringify(history));
    }
    return;
  }

  // Safe to insert into Supabase as authenticated user
  const { error } = await supabase.from("matches").insert([{
     wpm: result.netWpm,
     accuracy: result.accuracy,
     duration_ms: result.durationMs,
     user_id: user.id, // Good practice
     created_at: new Date().toISOString()
  }]);

  if (error) {
    console.error("Error saving match:", error);
  }
}
