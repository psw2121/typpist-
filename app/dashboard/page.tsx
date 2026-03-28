"use client";

import { useEffect, useState } from "react";
import TopNav from "@/components/layout/TopNav";
import styles from "./Dashboard.module.css";
import { User, Trophy, Flame, ChartLine, Users, Activity, Play } from "lucide-react";
import Link from "next/link";
import WpmChart from "@/components/dashboard/WpmChart";
import { supabase } from "@/utils/supabase/client";
import { FINGER_MAP } from "@/utils/typing-logic";

export default function Dashboard() {
  const [username, setUsername] = useState("Guest");
  const [stats, setStats] = useState({ bestWpm: 0, avgWpm: 0, testsCompleted: 0 });
  const [weakKeys, setWeakKeys] = useState<{key: string, acc: number}[]>([]);
  const [weakFinger, setWeakFinger] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      let name = "Guest";
      let matches: any[] = [];
      
      if (supabase) {
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) {
          name = userData.user.user_metadata?.username || userData.user.email?.split('@')[0] || "Player";
          
          const { data: dbMatches } = await supabase.from('matches').select('wpm, accuracy').order('created_at', { ascending: false });
          if (dbMatches) matches = dbMatches;
        } else {
          matches = JSON.parse(localStorage.getItem('match_history') || '[]');
        }
      } else {
        matches = JSON.parse(localStorage.getItem('match_history') || '[]');
      }
      
      
      setUsername(name);
      
      const statsStr = localStorage.getItem('global_key_stats') || '{}';
      const keyStats = JSON.parse(statsStr);
      const keyList: {key: string, acc: number}[] = [];
      const fingerScores: Record<string, { correct: number, errors: number }> = {};
      
      for (const [key, data] of Object.entries(keyStats) as [string, { correct: number, errors: number }][]) {
        const total = data.correct + data.errors;
        if (total > 0) {
           const acc = data.correct / total;
           keyList.push({ key, acc });
           
           const finger = FINGER_MAP[key];
           if (finger) {
             if (!fingerScores[finger]) fingerScores[finger] = { correct: 0, errors: 0 };
             fingerScores[finger].correct += data.correct;
             fingerScores[finger].errors += data.errors;
           }
        }
      }
      
      keyList.sort((a, b) => a.acc - b.acc);
      setWeakKeys(keyList.slice(0, 3));

      let worstScore = 1;
      let worstF = null;
      for (const [finger, data] of Object.entries(fingerScores)) {
        const total = data.correct + data.errors;
        if (total >= 5) {
          const acc = data.correct / total;
          if (acc < worstScore) {
            worstScore = acc;
            worstF = finger;
          }
        }
      }
      setWeakFinger(worstF);
      
      if (matches.length > 0) {
        const best = Math.max(...matches.map(m => m.wpm || m.netWpm || 0));
        const avg = Math.round(matches.reduce((sum, m) => sum + (m.wpm || m.netWpm || 0), 0) / matches.length);
        setStats({ bestWpm: best, avgWpm: avg, testsCompleted: matches.length });
      }
    }
    loadData();
  }, []);

  return (
    <main className={styles.mainLayout}>
      <TopNav />
      
      <div className={styles.dashboardContainer}>
        {/* Rank Card */}
        <section className={`${styles.rankCard} glass-panel`}>
          <div className={styles.userInfo}>
            <div className={styles.avatar}><User size={40} /></div>
            <div className={styles.userDetails}>
              <h2 className={styles.username}>{username}</h2>
              <div className={styles.badgeWrapper}>
                <span className={styles.streak}><Flame size={14} color="#ffaa00" /> {stats.testsCompleted > 0 ? "1 Day Streak" : "No Streak"}</span>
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
                <span className={styles.statValue}>{stats.bestWpm}</span>
              </div>
              <div className={`${styles.statCard} glass-panel`}>
                <span className={styles.statLabel}>Avg WPM</span>
                <span className={styles.statValue}>{stats.avgWpm}</span>
              </div>
              <div className={`${styles.statCard} glass-panel`}>
                <span className={styles.statLabel}>Tests Completed</span>
                <span className={styles.statValue}>{stats.testsCompleted}</span>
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
                {weakKeys.length > 0 ? (
                  weakKeys.map(wk => (
                    <span key={wk.key} className={styles.keyBadge}>{wk.key} ({Math.round(wk.acc * 100)}%)</span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.9rem', color: '#888' }}>Complete a test to see weak keys</span>
                )}
              </div>
              <p className={styles.mutedText} style={{ marginTop: '0.8rem' }}>
                {weakFinger ? `${weakFinger} needs practice` : weakKeys.length > 0 ? "Keep typing to evaluate!" : "No data available"}
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
