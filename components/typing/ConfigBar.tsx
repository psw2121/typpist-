"use client";

import styles from "./ConfigBar.module.css";
import { Clock, Hash, Zap } from "lucide-react";

export interface ConfigBarProps {
  duration: number;
  setDuration: (d: number) => void;
  category: string;
  setCategory: (c: string) => void;
  difficulty: string;
  setDifficulty: (d: string) => void;
  codeLanguage: string;
  setCodeLanguage: (l: string) => void;
}

export default function ConfigBar({
  duration, setDuration, category, setCategory, difficulty, setDifficulty, codeLanguage, setCodeLanguage
}: ConfigBarProps) {
  // Configured with active states
  return (
    <div className={`${styles.configBar} glass-panel`}>
      <div className={styles.section}>
        <span className={styles.icon}><Clock size={16} /></span>
        <button className={duration === 30 ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setDuration(30); }}>30</button>
        <button className={duration === 60 ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setDuration(60); }}>60</button>
        <button className={duration === 180 ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setDuration(180); }}>180</button>
        <button className={duration === 300 ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setDuration(300); }}>300</button>
      </div>

      <div className={styles.divider} />

      <div className={styles.section}>
        <span className={styles.icon}><Hash size={16} /></span>
        <button className={category === "words" ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setCategory("words"); }}>words</button>
        <button className={category === "quotes" ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setCategory("quotes"); }}>quotes</button>
        <button className={category === "zen" ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setCategory("zen"); }}>zen</button>
        <button className={category === "code" ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setCategory("code"); }}>code</button>
        {category === "code" && (
          <select 
            className={styles.languageSelect}
            value={codeLanguage}
            onChange={(e) => { e.target.blur(); setCodeLanguage(e.target.value); }}
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="java">Java</option>
          </select>
        )}
      </div>

      <div className={styles.divider} />

      <div className={styles.section}>
        <span className={styles.icon}><Zap size={16} /></span>
        <button className={difficulty === "normal" ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setDifficulty("normal"); }}>normal</button>
        <button className={difficulty === "hard" ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setDifficulty("hard"); }}>hard</button>
        <button className={difficulty === "master" ? styles.active : ""} onClick={(e) => { e.currentTarget.blur(); setDifficulty("master"); }}>master</button>
      </div>
    </div>
  );
}
