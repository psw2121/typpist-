"use client";

import { useEffect, useState, useCallback } from "react";
import TopNav from "@/components/layout/TopNav";
import TypingArea from "@/components/typing/TypingArea";
import ConfigBar from "@/components/typing/ConfigBar";
import KeyboardHeatmap from "@/components/typing/KeyboardHeatmap";
import { TypingResult } from "@/utils/typing-logic";
import { saveMatchResult } from "@/utils/supabase/client";
import styles from "./page.module.css";

const DEFAULT_WORDS = "the be to of and a in that have i it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us".split(" ");
const QUOTES = [
  "To be or not to be, that is the question.",
  "I think, therefore I am.",
  "The only thing we have to fear is fear itself.",
  "That's one small step for man, one giant leap for mankind.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts."
];
const CODE_SNIPPETS: Record<string, string[]> = {
  javascript: [
    "function calculateWpm(duration, chars) { return (chars / 5) / (duration / 60); }",
    "const [state, setState] = useState(initialState);"
  ],
  python: [
    "def calculate_wpm(duration, chars):\n    return (chars / 5) / (duration / 60)",
    "class TypistApp:\n    def __init__(self):\n        self.active = True"
  ],
  html: [
    "<div class=\"container\">\n  <h1>Typist App</h1>\n</div>"
  ],
  css: [
    ".container {\n  display: flex;\n  justify-content: center;\n}"
  ],
  java: [
    "public static void main(String[] args) {\n    System.out.println(\"Hello\");\n}"
  ]
};

function generateText(category: string, difficulty: string, duration: number, codeLanguage: string) {
  if (category === "quotes") {
    return QUOTES[Math.floor(Math.random() * QUOTES.length)] + " " + QUOTES[Math.floor(Math.random() * QUOTES.length)];
  }
  if (category === "code") {
    const snippets = CODE_SNIPPETS[codeLanguage] || CODE_SNIPPETS.javascript;
    return snippets[Math.floor(Math.random() * snippets.length)];
  }
  if (category === "zen") {
    // Generate an endless stream of words for Zen mode
    const result = [];
    for(let i=0; i<300; i++) {
      result.push(DEFAULT_WORDS[Math.floor(Math.random() * DEFAULT_WORDS.length)]);
    }
    return result.join(" ");
  }
  
  // "words" category
  const wordCount = 10 + Math.floor(duration * 1.5);
  const result = [];
  for(let i=0; i<wordCount; i++) {
    result.push(DEFAULT_WORDS[Math.floor(Math.random() * DEFAULT_WORDS.length)]);
  }
  return result.join(" ");
}

export default function Home() {
  const [duration, setDuration] = useState(30);
  const [category, setCategory] = useState("words");
  const [difficulty, setDifficulty] = useState("normal");
  const [codeLanguage, setCodeLanguage] = useState("javascript");

  const [text, setText] = useState("");
  const [result, setResult] = useState<TypingResult | null>(null);
  const [aiTip, setAiTip] = useState<string>("");
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    setText(generateText(category, difficulty, duration, codeLanguage));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConfigUpdate = useCallback((updates: { duration?: number, category?: string, difficulty?: string, codeLanguage?: string }) => {
    const d = updates.duration ?? duration;
    const c = updates.category ?? category;
    const dif = updates.difficulty ?? difficulty;
    const l = updates.codeLanguage ?? codeLanguage;
    
    if (updates.duration !== undefined) setDuration(d);
    if (updates.category !== undefined) setCategory(c);
    if (updates.difficulty !== undefined) setDifficulty(dif);
    if (updates.codeLanguage !== undefined) setCodeLanguage(l);

    setText(generateText(c, dif, d, l));
    setResult(null);
    setAiTip("");
    setResetKey(k => k + 1);
  }, [duration, category, difficulty, codeLanguage]);

  const handleFinish = async (res: TypingResult) => {
    setResult(res);
    
    // Save to Supabase (or localStorage if no env vars)
    await saveMatchResult(res);
    
    // Fetch Gemini Analysis tip
    setAiTip("Analyzing your typing pattern...");
    try {
      const resp = await fetch("/api/analyze", {
        method: "POST",
        body: JSON.stringify(res)
      });
      if (resp.ok) {
        const data = await resp.json();
        setAiTip(data.tip || "Focus on hitting the right keys at your own pace.");
      } else {
        setAiTip("Analysis unavailable. Keep practicing your weak ring finger keys!");
      }
    } catch {
      setAiTip("Keep up the good work. Try building up speed gradually.");
    }
  };

  const handleRestart = useCallback(() => {
    setResult(null);
    setAiTip("");
    setText(generateText(category, difficulty, duration, codeLanguage));
    setResetKey(k => k + 1);
  }, [duration, category, difficulty, codeLanguage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Retry shortcut: Tab + Enter
      if (e.key === "Enter" && result) {
        handleRestart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [result, handleRestart]);

  if (result) {
    return (
      <main className={styles.mainLayout}>
        <TopNav />
        <div className={`${styles.resultsContainer} glass-panel`}>
          <h2 className="text-gradient font-heading">Test Complete</h2>
          <div className={styles.statsGrid}>
            <div className={styles.statBox}>
              <span className={styles.statLabel}>WPM</span>
              <span className={styles.statValue}>{result.netWpm}</span>
            </div>
            <div className={styles.statBox}>
              <span className={styles.statLabel}>Accuracy</span>
              <span className={styles.statValue}>{result.accuracy}%</span>
            </div>
            <div className={styles.statBox}>
              <span className={styles.statLabel}>Time</span>
              <span className={styles.statValue}>{Math.round(result.durationMs / 1000)}s</span>
            </div>
          </div>
          
          <details className={styles.detailsDropdown}>
            <summary>Detailed Breakdown & AI Analysis</summary>
            
            <div className={styles.aiTipBox}>
              <h4 className="text-gradient font-heading" style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem'}}>
                <span style={{fontSize: '1.2rem'}}>✨</span> Tips
              </h4>
              <p>{aiTip}</p>
            </div>

            <KeyboardHeatmap />
          </details>

          <button onClick={handleRestart} className={styles.btnPrimary}>
            Retry (Enter)
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.mainLayout}>
      <TopNav />
      <div className={styles.typingSection}>
        <ConfigBar 
          duration={duration} setDuration={(v) => handleConfigUpdate({duration: v})}
          category={category} setCategory={(v) => handleConfigUpdate({category: v})}
          difficulty={difficulty} setDifficulty={(v) => handleConfigUpdate({difficulty: v})}
          codeLanguage={codeLanguage} setCodeLanguage={(v) => handleConfigUpdate({codeLanguage: v})}
        />
        {/* Pass category strictly to handle Zen mode rendering */}
        {(text || category === "zen") && <TypingArea key={`typing-${resetKey}`} category={category} text={text} duration={duration} onFinish={handleFinish} />}
      </div>
      
      <div className={styles.guestBanner}>
        <span>Create a free account to track your progress, race others, and climb the ranks.</span>
        <a href="/login" className={styles.signupLink}>Sign Up</a>
      </div>
    </main>
  );
}
