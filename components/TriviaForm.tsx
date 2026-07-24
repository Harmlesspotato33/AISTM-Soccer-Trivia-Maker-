"use client";

import { useState } from "react";

interface TriviaFormProps {
  onGenerate: (topic: string, difficulty: string, count: number) => void;
  loading: boolean;
}

export default function TriviaForm({ onGenerate, loading }: TriviaFormProps) {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [count, setCount] = useState(5);

  const popularTopics = [
    { label: "World Cup", icon: "" },
    { label: "UEFA Champions League", icon: "⭐" },
    { label: "Premier League", icon: "" },
    { label: "La Liga", icon: "🇸" },
    { label: "Players", icon: "⚽" },
    { label: "Rules", icon: "📋" },
  ];

  const difficulties = [
    { value: "easy", label: "Easy", color: "bg-[#26890c]" },
    { value: "medium", label: "Medium", color: "bg-[#d89e00]" },
    { value: "hard", label: "Hard", color: "bg-[#1368ce]" },
    { value: "expert", label: "Expert", color: "bg-[#e21b3c]" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    onGenerate(topic, difficulty, count);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-3xl p-8 space-y-6">
      <div>
        <label className="block text-sm font-bold text-purple-200 mb-3 uppercase tracking-wider">
          Select Topic
        </label>
        <div className="flex flex-wrap gap-3">
          {popularTopics.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setTopic(t.label)}
              className={`px-5 py-2.5 text-sm font-bold rounded-xl transition-all hover:scale-105 active:scale-95 ${
                topic === t.label
                  ? "bg-white text-purple-900 shadow-lg"
                  : "bg-white/10 text-white hover:bg-white/20 border-2 border-white/20"
              }`}
            >
              <span className="mr-2">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-purple-200 mb-3 uppercase tracking-wider">
          Difficulty
        </label>
        <div className="grid grid-cols-4 gap-3">
          {difficulties.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => setDifficulty(d.value)}
              className={`py-4 rounded-xl text-white font-black text-lg transition-all hover:scale-105 active:scale-95 shadow-lg ${
                difficulty === d.value
                  ? `${d.color} ring-4 ring-white/50 scale-105`
                  : `${d.color} opacity-50 hover:opacity-75`
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-purple-200 mb-3 uppercase tracking-wider">
          Number of Questions
        </label>
        <div className="grid grid-cols-4 gap-3">
          {[3, 5, 10, 15].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setCount(n)}
              className={`py-4 rounded-xl font-black text-lg transition-all hover:scale-105 active:scale-95 ${
                count === n
                  ? "bg-white text-purple-900 shadow-lg ring-4 ring-purple-300/50 scale-105"
                  : "bg-white/10 text-white hover:bg-white/20 border-2 border-white/20"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !topic.trim()}
        className="w-full py-5 px-6 bg-gradient-to-r from-[#e21b3c] via-[#d89e00] to-[#26890c] hover:from-[#ff2d4f] hover:via-[#f0b000] hover:to-[#2ea00f] disabled:opacity-30 disabled:cursor-not-allowed text-white font-black rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl text-xl tracking-wide"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-3">
            <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Generating...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            START GAME
          </span>
        )}
      </button>
    </form>
  );
}
