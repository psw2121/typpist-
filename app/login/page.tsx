"use client";

import { useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { ArrowLeft, Github, Mail } from "lucide-react";
import Link from "next/link";
import styles from "./Login.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return setMessage("Supabase is not connected. Connect via environment variables.");
    
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` }
    });
    
    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Check your email for the magic link!");
    }
    setLoading(false);
  };

  const handleGithubLogin = async () => {
    if (!supabase) return setMessage("Supabase is not connected.");
    await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: `${window.location.origin}/dashboard` }
    });
  };

  return (
    <main className={styles.mainLayout}>
      <Link href="/" className={styles.backBtn}>
        <ArrowLeft size={20} /> Back to Home
      </Link>
      
      <div className={`${styles.loginCard} glass-panel`}>
        <h1 className="text-gradient font-heading" style={{ textAlign: "center", marginBottom: "2rem" }}>
          Welcome to Typist
        </h1>
        
        <form onSubmit={handleMagicLink} className={styles.formGroup}>
          <label htmlFor="email">Sign in with Magic Link</label>
          <input 
            type="email" 
            id="email"
            placeholder="your@email.com" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={styles.inputField}
          />
          <button type="submit" disabled={loading} className={styles.primaryBtn}>
            <Mail size={18} /> {loading ? "Sending..." : "Send Magic Link"}
          </button>
        </form>

        <div className={styles.divider}>
          <span>OR</span>
        </div>

        <button onClick={handleGithubLogin} className={styles.githubBtn}>
          <Github size={18} /> Continue with GitHub
        </button>

        {message && <p className={styles.messageList}>{message}</p>}
      </div>
    </main>
  );
}
