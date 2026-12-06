'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Type,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  RotateCcw,
  Delete,
  Trophy,
} from 'lucide-react';

const WORDS = [
  'REACT', 'STACK', 'CLOUD', 'LINUX', 'SWIFT', 'DEBUG', 'ASYNC', 'FETCH', 'CACHE', 'TOKEN',
  'PROXY', 'QUERY', 'INDEX', 'SCALE', 'ROUTE', 'BUILD', 'LOGIC', 'ARRAY', 'CLASS', 'FRAME',
  'PIXEL', 'LASER', 'SPARK', 'CYBER', 'PULSE', 'BRAVE', 'CRISP', 'FLAME', 'GLIDE', 'PRIME',
];

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

type LetterState = 'correct' | 'present' | 'absent' | 'empty';

function evaluateGuess(guess: string, target: string): LetterState[] {
  const res: LetterState[] = Array(5).fill('absent');
  const targetChars = target.split('');
  const used = Array(5).fill(false);

  for (let i = 0; i < 5; i++) {
    if (guess[i] === targetChars[i]) {
      res[i] = 'correct';
      used[i] = true;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] === 'correct') continue;
    const idx = targetChars.findIndex((ch, j) => !used[j] && ch === guess[i]);
    if (idx !== -1) {
      res[i] = 'present';
      used[idx] = true;
    }
  }
  return res;
}

export default function WordlePage() {
  const [target, setTarget] = useState(() => WORDS[Math.floor(Math.random() * WORDS.length)]);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [streak, setStreak] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    try {
      const saved = localStorage.getItem('wordle_streak');
      if (saved) setStreak(Number(saved) || 0);
    } catch {}
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {}
  };

  const newWord = () => {
    setTarget(WORDS[Math.floor(Math.random() * WORDS.length)]);
    setGuesses([]);
    setCurrent('');
    setStatus('playing');
  };

  const handleKey = useCallback(
    (key: string) => {
      if (status !== 'playing') return;
      if (key === 'BACK' || key === 'BACKSPACE') {
        setCurrent((c) => c.slice(0, -1));
      } else if (key === 'ENTER') {
        if (current.length !== 5) return;
        const nextGuesses = [...guesses, current];
        setGuesses(nextGuesses);
        setCurrent('');
        if (current === target) {
          setStatus('won');
          const nextStreak = streak + 1;
          setStreak(nextStreak);
          try { localStorage.setItem('wordle_streak', String(nextStreak)); } catch {}
        } else if (nextGuesses.length >= 6) {
          setStatus('lost');
          setStreak(0);
          try { localStorage.setItem('wordle_streak', '0'); } catch {}
        }
      } else if (/^[A-Z]$/.test(key) && current.length < 5) {
        setCurrent((c) => c + key);
      }
    },
    [status, current, guesses, target, streak]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      handleKey(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  const keyColors: Record<string, LetterState> = {};
  for (const g of guesses) {
    const states = evaluateGuess(g, target);
    g.split('').forEach((ch, i) => {
      const prev = keyColors[ch];
      const next = states[i];
      if (prev === 'correct') return;
      if (prev === 'present' && next === 'absent') return;
      keyColors[ch] = next;
    });
  }

  return (
    <div className="fixed inset-0 z-[90] w-full h-[100dvh] overflow-hidden flex flex-col bg-[#F3F5F8] dark:bg-[#0B0F17] text-[#0F172A] dark:text-slate-100 transition-colors">
      <header className="h-[52px] shrink-0 bg-white dark:bg-[#111827] border-b border-[#E5E7EB] dark:border-slate-800 px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link href="/games" className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-[12px] font-semibold shrink-0">
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Arcade</span>
            <span className="sm:hidden">Arcade</span>
          </Link>
          <div className="min-w-0">
            <div className="text-[14px] font-bold truncate flex items-center gap-1.5">
              <Type className="w-4 h-4 text-[#2563EB] shrink-0" />
              Word Guess Studio
            </div>
            <div className="text-[11px] text-[#94A3B8] truncate">
              5-Letter Puzzle • 6 Attempts • Endless Tech &amp; Classic Words • 100% Offline
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-xs font-mono font-bold">
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> Streak: {streak}
          </div>
          <button type="button" onClick={newWord} className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Word</span>
          </button>
          <button type="button" onClick={toggleTheme} className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 cursor-pointer">
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className={`hidden md:flex flex-col shrink-0 bg-white dark:bg-[#111827] border-r border-[#E5E7EB] dark:border-slate-800 transition-all duration-200 ${railCollapsed ? 'w-[52px]' : 'w-[252px]'}`}>
          <div className="p-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
            {!railCollapsed && <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1.5">How to Play</span>}
            <button type="button" onClick={() => setRailCollapsed((v) => !v)} className="p-1.5 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-slate-800 text-slate-500 ml-auto cursor-pointer">
              {railCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
          {!railCollapsed && (
            <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40">
                <strong className="text-emerald-600">Green</strong>: Right letter in the right spot.
              </div>
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40">
                <strong className="text-amber-600">Amber</strong>: Right letter in the wrong spot.
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <strong className="text-slate-500">Gray</strong>: Letter is not in the word.
              </div>
            </div>
          )}
        </aside>

        <main className="flex-1 flex flex-col items-center justify-center p-4 gap-4 overflow-y-auto select-none">
          {status !== 'playing' && (
            <div className={`px-5 py-2.5 rounded-2xl border font-bold text-sm flex items-center gap-3 ${status === 'won' ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'}`}>
              <span>{status === 'won' ? `🎉 Solved in ${guesses.length}/6!` : `Word was ${target}`}</span>
              <button type="button" onClick={newWord} className="px-3 py-1 rounded-lg bg-[#2563EB] text-white text-xs cursor-pointer">Next Word</button>
            </div>
          )}

          <div className="grid grid-rows-6 gap-2">
            {Array.from({ length: 6 }).map((_, r) => {
              const word = r < guesses.length ? guesses[r] : r === guesses.length ? current : '';
              const states = r < guesses.length ? evaluateGuess(word, target) : null;
              return (
                <div key={r} className="grid grid-cols-5 gap-2">
                  {Array.from({ length: 5 }).map((__, c) => {
                    const ch = word[c] || '';
                    const st = states ? states[c] : 'empty';
                    const cls =
                      st === 'correct'
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : st === 'present'
                          ? 'bg-amber-500 border-amber-500 text-white'
                          : st === 'absent'
                            ? 'bg-slate-500 border-slate-500 text-white'
                            : 'bg-white dark:bg-[#111827] border-[#CBD5E1] dark:border-slate-700';
                    return (
                      <div key={c} className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 flex items-center justify-center text-xl font-black font-mono ${cls}`}>
                        {ch}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5 w-full max-w-md">
            {KEYBOARD_ROWS.map((row, idx) => (
              <div key={idx} className="flex justify-center gap-1">
                {row.map((k) => {
                  const st = keyColors[k];
                  const cls =
                    st === 'correct'
                      ? 'bg-emerald-500 text-white'
                      : st === 'present'
                        ? 'bg-amber-500 text-white'
                        : st === 'absent'
                          ? 'bg-slate-400 dark:bg-slate-700 text-white opacity-60'
                          : 'bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700';
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleKey(k)}
                      className={`h-10 ${k.length > 1 ? 'px-3 text-[11px]' : 'flex-1 max-w-[38px] text-xs'} rounded-lg font-bold flex items-center justify-center cursor-pointer ${cls}`}
                    >
                      {k === 'BACK' ? <Delete className="w-4 h-4" /> : k}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

// Copyright (c) 2026 Isuru Sameera (https://adins.lk)
