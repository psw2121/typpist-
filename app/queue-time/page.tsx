"use client";

import { useEffect, useState, useCallback } from "react";
import TypingArea from "@/components/typing/TypingArea";
import { TypingResult } from "@/utils/typing-logic";
import styles from "./Queue.module.css";
import { X, Gamepad2 } from "lucide-react";
import Link from "next/link";

const QUEUE_WORDS = "enemy spotted pushing a site rotate mid defuse flanking one hp ultimate ready drop avp utility flash smoke entry frag spike planted hiding corner clear angles holding crossfire retake spawn".split(" ");

function generateQueueText(wordCount: number = 20) {
  const result = [];
  for(let i=0; i<wordCount; i++) {
    const randomWord = QUEUE_WORDS[Math.floor(Math.random() * QUEUE_WORDS.length)];
    result.push(randomWord);
  }
  return result.join(" ");
}

export default function QueueTimeMode() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<TypingResult | null>(null);

  useEffect(() => {
    setText(generateQueueText(30));
  }, []);

  const handleFinish = (res: TypingResult) => {
    setResult(res);
  };

  const handleAbort = useCallback(() => {
    // In a real app, this might calculate WPM up to this point and show a mini summary.
    // For now, let's just show an "Aborted" state.
    setResult({
      rawWpm: 0, netWpm: 0, accuracy: 0, errorRate: 0, durationMs: 0, correctChars: 0, incorrectChars: 0
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleAbort();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleAbort]);

  if (result) {
    return (
      <main className={styles.queueMain}>
        <div className={`${styles.abortSummary} glass-panel`}>
          <h2>{result.netWpm > 0 ? "Queue Popped!" : "Match Found / Aborted"}</h2>
          {result.netWpm > 0 && (
            <p>You typed at <span className={styles.accentText}>{result.netWpm} WPM</span> before leaving.</p>
          )}
          <Link href="/dashboard" className={styles.returnBtn}>Return to Dashboard</Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.queueMain}>
      <div className={styles.topBar}>
        <div className={styles.modeIndicator}>
          <Gamepad2 size={18} className={styles.accentText} />
          <span>Queue-Time Practice</span>
          <span className={styles.pulseDot} />
        </div>
        
        <button onClick={handleAbort} className={`${styles.abortBtn} glass-panel`}>
          <X size={16} /> Abort (Esc)
        </button>
      </div>

      <div className={styles.typingContainer}>
        {text && <TypingArea text={text} onFinish={handleFinish} />}
      </div>
      
      <div className={styles.footerHint}>
        Instantly ends when game queue pops. Keyboard heatmap data is saved.
      </div>
    </main>
  );
}
