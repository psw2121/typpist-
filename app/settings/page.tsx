"use client";

import TopNav from "@/components/layout/TopNav";
import styles from "./Settings.module.css";
import { Settings, Save } from "lucide-react";

export default function SettingsPage() {
  return (
    <main className="main-layout" style={{ alignItems: "flex-start", paddingTop: "8rem" }}>
      <TopNav />
      <div className={styles.settingsContainer}>
        <div className={styles.header}>
          <Settings size={28} className={styles.accentText} />
          <h2>Settings</h2>
        </div>

        <section className={styles.section}>
          <h3>Theme & Appearance</h3>
          <div className={styles.field}>
            <label>Accent Color</label>
            <div className={styles.colorOptions}>
              <button className={`${styles.colorBtn} ${styles.cyan}`} title="Neon Cyan" />
              <button className={`${styles.colorBtn} ${styles.purple}`} title="Cyber Purple" />
              <button className={`${styles.colorBtn} ${styles.green}`} title="Matrix Green" />
              <button className={`${styles.colorBtn} ${styles.orange}`} title="Sunset Orange" />
            </div>
          </div>
          <div className={styles.field}>
            <label>Glassmorphism Intensity</label>
            <input type="range" min="10" max="100" defaultValue="60" />
          </div>
        </section>

        <section className={styles.section}>
          <h3>Typing Preferences</h3>
          <div className={styles.field}>
            <label>Keyboard Layout</label>
            <select className={styles.select}>
              <option>QWERTY</option>
              <option>DVORAK</option>
              <option>COLEMAK</option>
              <option>AZERTY</option>
            </select>
          </div>
          <div className={styles.field}>
            <label>Font Family</label>
            <select className={styles.select}>
              <option>JetBrains Mono</option>
              <option>Fira Code</option>
              <option>Roboto Mono</option>
            </select>
          </div>
        </section>

        <button className={styles.saveBtn}>
          <Save size={18} /> Save Changes
        </button>
      </div>
    </main>
  );
}
