"use client";

import React, { useState, useEffect, useRef } from "react";
import styles from "./TypingArea.module.css";
import { calculateWpm } from "@/utils/typing-logic";
import gsap from "gsap";

export interface TypingAreaProps {
  text: string;
  duration?: number; // in seconds
  category?: string;
  onFinish?: (result: any) => void;
}

interface CharState {
  expected: string;
  typed: string | null;
  status: "pending" | "correct" | "incorrect";
}

const CharNode = React.memo(({ char, i, isCurrent }: { char: CharState, i: number, isCurrent: boolean }) => {
  let className = styles.char;
  
  if (char.status === "correct") className += ` ${styles.correct}`;
  if (char.status === "incorrect") className += ` ${styles.incorrect}`;
  if (isCurrent) className += ` ${styles.active}`;

  return (
    <span className={className} data-char-index={i}>
      <span className={styles.expected}>{char.expected}</span>
      {char.status === "incorrect" && (
        <span className={styles.actualKeyError}>{char.typed}</span>
      )}
    </span>
  );
});
CharNode.displayName = "CharNode";

export default function TypingArea({ text, duration = 30, category, onFinish }: TypingAreaProps) {
  const [chars, setChars] = useState<CharState[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(duration);
  const [accuracy, setAccuracy] = useState<number>(100);
  const [isFinished, setIsFinished] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number | null>(null);
  const correctCharsRef = useRef<number>(0);
  const isFinishedRef = useRef<boolean>(false);
  const currentIndexRef = useRef<number>(0);
  const keyStatsRef = useRef<Record<string, { correct: number, errors: number }>>({});

  useEffect(() => {
    setChars(
      text.split("").map((char) => ({
        expected: char,
        typed: null,
        status: "pending",
      }))
    );
    setCurrentIndex(0);
    setStartTime(null);
    setTimeLeft(category === "zen" ? 0 : duration);
    setAccuracy(100);
    setIsFinished(false);
    
    // Sync Refs
    startTimeRef.current = null;
    correctCharsRef.current = 0;
    isFinishedRef.current = false;
    currentIndexRef.current = 0;
    keyStatsRef.current = {};
  }, [text, duration, category]);

  // Timer Effect
  useEffect(() => {
    if (!startTime || isFinished) return;

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      if (category === "zen") {
        setTimeLeft(elapsed); // Count up
      } else {
        const remaining = duration - elapsed;
        if (remaining <= 0) {
          setTimeLeft(0);
          setIsFinished(true);
          isFinishedRef.current = true;
          clearInterval(interval);
        } else {
          setTimeLeft(remaining);
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [startTime, duration, isFinished, category]);

  // Finish Effect
  useEffect(() => {
    if (isFinished && onFinish && startTime) {
      const correctCount = chars.filter(c => c.status === "correct").length;
      const incorrectCount = chars.filter(c => c.status === "incorrect").length;
      onFinish(calculateWpm(startTime, Date.now(), correctCount, incorrectCount, keyStatsRef.current));
    }
  }, [isFinished, chars, onFinish, startTime]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFinished) return;
      // Ignore meta keys to allow shortcuts like reload, dev tools, etc.
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      
      // Prevent scrolling when typing space
      if (e.key === " ") e.preventDefault();

      if (!startTime && e.key.length === 1) {
        setStartTime(Date.now());
        startTimeRef.current = Date.now();
      }

      setChars((prev) => {
        const newChars = [...prev];

        if (e.key === "Backspace") {
          // If the character we are currently on is already marked incorrect (due to lock constraint)
          if (newChars[currentIndex] && newChars[currentIndex].status !== "pending") {
            newChars[currentIndex] = { ...newChars[currentIndex], status: "pending", typed: null };
            currentIndexRef.current = currentIndex;
          } else if (currentIndex > 0) {
            const newIndex = currentIndex - 1;
            newChars[newIndex] = { ...newChars[newIndex], status: "pending", typed: null };
            setCurrentIndex(newIndex);
            currentIndexRef.current = newIndex;
          }
          
          // Recalculate accuracy after backspace
          const correct = newChars.filter(c => c.status === "correct").length;
          const incorrect = newChars.filter(c => c.status === "incorrect").length;
          const total = correct + incorrect;
          setAccuracy(total > 0 ? Math.round((correct / total) * 100) : 100);
          
          return newChars;
        }

        if (e.key.length === 1) {
          if (currentIndex < text.length) {
            const expectedChar = newChars[currentIndex].expected;
            
            // Calculate consecutive errors leading up to the current index
            let consecutiveErrors = 0;
            for (let i = currentIndex - 1; i >= 0; i--) {
              if (newChars[i].status === "incorrect") {
                consecutiveErrors++;
              } else {
                break;
              }
            }
            
            if (e.key === expectedChar) {
              if (!keyStatsRef.current[expectedChar]) keyStatsRef.current[expectedChar] = { correct: 0, errors: 0 };
              keyStatsRef.current[expectedChar].correct++;
              newChars[currentIndex] = { ...newChars[currentIndex], status: "correct", typed: e.key };
              setCurrentIndex(currentIndex + 1);
              
              if (currentIndex + 1 === text.length) {
                setIsFinished(true);
              }
            } else {
              // Highlight as incorrect
              if (!keyStatsRef.current[expectedChar]) keyStatsRef.current[expectedChar] = { correct: 0, errors: 0 };
              keyStatsRef.current[expectedChar].errors++;
              newChars[currentIndex] = { ...newChars[currentIndex], status: "incorrect", typed: e.key };
              
              // Only advance cursor if we haven't hit the consecutive error limit (3)
              if (consecutiveErrors < 3) {
                setCurrentIndex(currentIndex + 1);
                
                if (currentIndex + 1 === text.length) {
                  setIsFinished(true);
                }
              }
            }
            
            // Recalculate accuracy
            const correct = newChars.filter(c => c.status === "correct").length;
            correctCharsRef.current = correct;
            const incorrect = newChars.filter(c => c.status === "incorrect").length;
            const total = correct + incorrect;
            setAccuracy(total > 0 ? Math.round((correct / total) * 100) : 100);
            
            currentIndexRef.current = newChars.filter(c => c.status !== "pending").length;
            if (consecutiveErrors >= 3) {
                // If locked, index is the same
                currentIndexRef.current = currentIndex;
            } else if (e.key === expectedChar || consecutiveErrors < 3) {
                 currentIndexRef.current = currentIndex + 1;
            }
          }
        }

        return newChars;
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, text.length, startTime, isFinished, chars]);

  // ANIMATION STATE BRIDGE (Bypassing React re-renders)
  useEffect(() => {
    let rafId: number;
    let wpmIntensity = 0;
    
    // Smooth LERP state for cursor
    let currentX = -1;
    let currentY = -1;

    const bridgeLoop = () => {
      if (startTimeRef.current && !isFinishedRef.current) {
        // Calculation intensity bridge
        const elapsed = (Date.now() - startTimeRef.current) / 60000;
        const currentWpm = (correctCharsRef.current / 5) / (elapsed || 0.01);
        wpmIntensity = currentWpm / 120;
        document.documentElement.style.setProperty('--wpm-intensity', wpmIntensity.toFixed(3));
      }
      rafId = requestAnimationFrame(bridgeLoop);
    };

    const updateCursor = () => {
      const activeSpan = containerRef.current?.querySelector(`[data-char-index='${currentIndexRef.current}']`) as HTMLElement;
      const cursorEl = document.getElementById("custom-elastic-cursor");
      
      if (activeSpan && cursorEl) {
        // --- READ PHASE ---
        const targetX = activeSpan.offsetLeft;
        const spanHeight = activeSpan.offsetHeight;
        const cursorHeight = cursorEl.offsetHeight;
        const targetY = activeSpan.offsetTop + (spanHeight - cursorHeight) / 2;
        
        const currentIntensity = wpmIntensity;
        const isFin = isFinishedRef.current;

        // --- WRITE PHASE ---
        // Fast Manual LERP for Framerate-independent elasticity
        if (currentX === -1) {
          currentX = targetX;
          currentY = targetY;
        } else {
          // dt ensures consistent tracking speed regardless of 60hz vs 144hz monitors
          const dt = gsap.ticker.deltaRatio(60); 
          currentX += (targetX - currentX) * (0.4 * dt);
          currentY += (targetY - currentY) * (0.4 * dt);
        }

        gsap.set(cursorEl, {
          x: currentX,
          y: currentY,
          scaleX: 1 + (currentIntensity * 4), 
          opacity: isFin ? 0 : 1
        });
      }
    };

    // Attach to loops
    rafId = requestAnimationFrame(bridgeLoop);
    gsap.ticker.add(updateCursor);

    return () => {
      cancelAnimationFrame(rafId);
      gsap.ticker.remove(updateCursor);
    };
  }, []);

  // Function to format time
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}:${s < 10 ? '0' : ''}${s}` : `${s}s`;
  };

  const elapsedSeconds = category === "zen" ? timeLeft : (duration - timeLeft);
  const correctChars = chars.filter(c => c.status === "correct").length;
  const liveWpm = elapsedSeconds > 0 ? Math.round((correctChars / 5) / (elapsedSeconds / 60)) : 0;

  return (
    <div className={`${styles.typingContainer} mono`}>
      <div className={styles.liveStats}>
        <div className={styles.statLabel}>{liveWpm} WPM</div>
        <div className={styles.statLabel}>{formatTime(timeLeft)}</div>
        <div className={styles.statLabel}>{accuracy}%</div>
      </div>

      <div 
        className={styles.textWrapper} 
        ref={containerRef}
      >
        {(() => {
          const words = [];
          let currentWord = [];
          
          for (let i = 0; i < chars.length; i++) {
            const char = chars[i];
            currentWord.push(<CharNode key={i} char={char} i={i} isCurrent={i === currentIndex} />);
            if (char.expected === " ") {
              words.push(currentWord);
              currentWord = [];
            }
          }
          if (currentWord.length > 0) words.push(currentWord);

          return words.map((wordElements, wordIdx) => (
            <span key={`word-${wordIdx}`} className={styles.word}>
              {wordElements}
            </span>
          ));
        })()}
        <div id="custom-elastic-cursor" className={styles.customCursor}></div>
      </div>
    </div>
  );
}
