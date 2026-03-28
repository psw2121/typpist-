"use client";

import styles from "./KeyboardHeatmap.module.css";
import { Info } from "lucide-react";

const ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"]
];

export default function KeyboardHeatmap() {
  // Mock data for heatmap visualization
  const getAccuracyColor = (char: string) => {
    const r = Math.random();
    if (r > 0.8) return styles.good;     // >95% (Green)
    if (r > 0.3) return styles.average;  // 80-95% (Yellow)
    return styles.poor;                  // <80% (Red)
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
              <div key={key} className={`${styles.key} ${getAccuracyColor(key)}`} title={`${key} key accuracy`}>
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
        ⚠ Weak Finger: Left Ring (S, W, X)
      </div>
    </div>
  );
}
