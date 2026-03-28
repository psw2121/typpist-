"use client";

import TopNav from "@/components/layout/TopNav";
import styles from "./Dashboard.module.css";
import { User, Trophy, Flame, ChartLine, Users, Activity, Play } from "lucide-react";
import Link from "next/link";
import WpmChart from "@/components/dashboard/WpmChart";

export default function Dashboard() {
  return (
    <main className={styles.mainLayout}>
      <TopNav />
      
      <div className={styles.dashboardContainer}>
        {/* Rank Card */}
        <section className={`${styles.rankCard} glass-panel`}>
          <div className={styles.userInfo}>
            <div className={styles.avatar}><User size={40} /></div>
            <div className={styles.userDetails}>
              <h2 className={styles.username}>Guest_7294</h2>
              <div className={styles.badgeWrapper}>
                <span className={styles.streak}><Flame size={14} color="#ffaa00" /> 12 Day Streak</span>
              </div>
            </div>
          </div>
        </section>

        <div className={styles.grid}>
          {/* Main Content Area */}
          <div className={styles.mainCol}>
            {/* Quick Play & Queue Time Mode */}
            <div className={styles.actionRow}>
              <Link href="/" className={`${styles.actionBtn} ${styles.primaryBtn}`}>
                <Play size={20} fill="currentColor" /> Quick Play (Solo)
              </Link>
              <Link href="/queue-time" className={`${styles.actionBtn} ${styles.queueBtn}`}>
                <Activity size={20} /> Queue-Time Mode
              </Link>
            </div>

            {/* Quick Stats */}
            <section className={styles.statsPanel}>
              <div className={`${styles.statCard} glass-panel`}>
                <span className={styles.statLabel}>Best WPM</span>
                <span className={styles.statValue}>112</span>
              </div>
              <div className={`${styles.statCard} glass-panel`}>
                <span className={styles.statLabel}>Avg WPM</span>
                <span className={styles.statValue}>98</span>
              </div>
              <div className={`${styles.statCard} glass-panel`}>
                <span className={styles.statLabel}>Tests Completed</span>
                <span className={styles.statValue}>42</span>
              </div>
            </section>

            <WpmChart />
          </div>

          {/* Sidebar Area */}
          <div className={styles.sidebarCol}>
            <section className={`${styles.sideCard} glass-panel`}>
              <div className={styles.cardHeader}>
                <Activity size={18} />
                <h3>Weak Keys</h3>
              </div>
              <div className={styles.weakKeysList}>
                <span className={styles.keyBadge}>S (72%)</span>
                <span className={styles.keyBadge}>X (76%)</span>
                <span className={styles.keyBadge}>W (81%)</span>
              </div>
              <p className={styles.mutedText} style={{ marginTop: '0.8rem' }}>Left Ring Finger needs practice</p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
