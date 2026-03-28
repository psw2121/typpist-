"use client";

import styles from "./KeyboardHeatmap.module.css";
import { Info } from "lucide-react";
import { useEffect, useState } from "react";
import { FINGER_MAP } from "@/utils/typing-logic";

const ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"]
];

export default function KeyboardHeatmap() {
  const [keyStats, setKeyStats] = useState<Record<string, { correct: number, errors: number }>>({});
  const [weakFinger, setWeakFinger] = useState<string | null>(null);

  useEffect(() => {
    const stats = JSON.parse(localStorage.getItem('global_key_stats') || '{}');
    setKeyStats(stats);

    const fingerScores: Record<string, { correct: number, errors: number }> = {};
    for (const [key, data] of Object.entries(stats) as [string, { correct: number, errors: number }][]) {
      const finger = FINGER_MAP[key];
      if (finger && (data.correct > 0 || data.errors > 0)) {
        if (!fingerScores[finger]) fingerScores[finger] = { correct: 0, errors: 0 };
        fingerScores[finger].correct += data.correct;
        fingerScores[finger].errors += data.errors;
      }
    }

    let worstScore = 1;
    let worstFinger = null;
    for (const [finger, data] of Object.entries(fingerScores)) {
      const total = data.correct + data.errors;
      if (total >= 5) {
        const acc = data.correct / total;
        if (acc < worstScore) {
          worstScore = acc;
          worstFinger = finger;
        }
      }
    }
    setWeakFinger(worstFinger);
  }, []);

  const getAccuracyColor = (char: string) => {
    const stat = keyStats[char];
    if (!stat || (stat.correct === 0 && stat.errors === 0)) return ""; 
    const total = stat.correct + stat.errors;
    const acc = stat.correct / total;

    if (acc >= 0.95) return styles.good;
    if (acc >= 0.8) return styles.average;
    return styles.poor;
  };

  return (
    <div className={styles.heatmapWrapper}>
      <h3 className={styles.title}>
        <Info size={16} /> Keyboard Heatmap (Accuracy)
      </h3>
      <div className={styles.keyboard}>
        {ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className={styles.row}>
            {row.map(key => (
              <div key={key} className={`${styles.key} ${getAccuracyColor(key)}`} title={`${key} accuracy: ${keyStats[key] ? Math.round((keyStats[key].correct/(keyStats[key].correct+keyStats[key].errors))*100) : 0}%`}>
                {key}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className={styles.legend}>
        <span className={styles.good}><span className={styles.dot}></span> 95%+</span>
        <span className={styles.average}><span className={styles.dot}></span> 80-95%</span>
        <span className={styles.poor}><span className={styles.dot}></span> &lt;80%</span>
      </div>
      <div className={styles.weakCallout}>
        {weakFinger ? `⚠ Weak Finger: ${weakFinger}` : "⚠ Complete tests to determine your weak finger!"}
      </div>
    </div>
  );
}
