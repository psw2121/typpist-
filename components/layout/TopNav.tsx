"use client";

import React from "react";
import Link from "next/link";
import styles from "./TopNav.module.css";
import { User, Trophy, Settings, Keyboard } from "lucide-react";

const TopNav = React.memo(() => {
  return (
    <nav className={styles.nav}>
      <Link href="/dashboard" className={styles.logo} style={{ textDecoration: 'none' }}>
        <Keyboard className={styles.logoIcon} />
        <span className="text-gradient font-heading">Typist</span>
      </Link>
      
      <div className={styles.links}>
        <Link href="/settings" className={styles.link}>
          <Settings size={18} />
        </Link>
        <Link href="/login" className={`${styles.link} glass-panel ${styles.loginBtn}`}>
          <User size={18} />
          <span>Login</span>
        </Link>
      </div>
    </nav>
  );
});

TopNav.displayName = "TopNav";

export default TopNav;
