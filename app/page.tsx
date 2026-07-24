"use client";

import { useState } from "react";
import TriviaForm from "@/components/TriviaForm";
import TriviaDisplay from "@/components/TriviaDisplay";
import MultiplayerLobby from "@/components/MultiplayerLobby";
import MultiplayerGame from "@/components/MultiplayerGame";

export interface TriviaQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export default function Home() {
  const [trivia, setTrivia] = useState<TriviaQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMultiplayer, setShowMultiplayer] = useState(false);
  const [multiplayerState, setMultiplayerState] = useState<{
    roomCode: string;
    playerName: string;
    questions: TriviaQuestion[];
  } | null>(null);

  const handleGenerate = async (topic: string, difficulty: string, count: number) => {
    setLoading(true);
    setError(null);
    setTrivia([]);

    try {
      const response = await fetch("/api/generate-trivia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, difficulty, count }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to generate trivia");
      }

      const data = await response.json();
      setTrivia(data.questions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleStartMultiplayer = async (roomCode: string, playerName: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/generate-trivia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: "random", difficulty: "medium", count: 10 }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate trivia");
      }

      const data = await response.json();
      setMultiplayerState({
        roomCode,
        playerName,
        questions: data.questions
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (multiplayerState) {
    return (
      <MultiplayerGame
        roomCode={multiplayerState.roomCode}
        playerName={multiplayerState.playerName}
        questions={multiplayerState.questions}
        onFinish={() => setMultiplayerState(null)}
      />
    );
  }

  if (showMultiplayer) {
    return (
      <MultiplayerLobby
        onBack={() => setShowMultiplayer(false)}
        onStartGame={handleStartMultiplayer}
      />
    );
  }

  if (trivia.length > 0) {
    return <TriviaDisplay questions={trivia} onFinish={() => setTrivia([])} />;
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#46178f] via-[#6b21a8] to-[#46178f]">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-pink-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      <div className="relative z-10 p-8 pb-20 sm:p-20">
        <main className="max-w-4xl mx-auto flex flex-col gap-8 items-center">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-6 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white font-semibold mb-4">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              AI-Powered Trivia
            </div>
            <h1 className="text-7xl font-black text-white tracking-tight">
              AISTM
            </h1>
            <p className="text-xl text-purple-200 font-light">
              Artificial Intelligence Soccer Trivia Maker
            </p>
          </div>

          <div className="w-full">
            <TriviaForm onGenerate={handleGenerate} loading={loading} />
          </div>

          {error && (
            <div className="w-full bg-red-500/20 backdrop-blur-sm border-2 border-red-500/50 rounded-2xl p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-red-500/30 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-red-300" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
              </div>
              <p className="text-red-200 text-lg font-medium">{error}</p>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center gap-6 py-16">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-purple-500/30 rounded-full" />
                <div className="absolute inset-0 w-24 h-24 border-4 border-transparent border-t-white rounded-full animate-spin" />
              </div>
              <p className="text-white text-xl font-semibold">Generating your trivia...</p>
            </div>
          )}
        </main>
      </div>

      <button
        onClick={() => setShowMultiplayer(true)}
        className="fixed bottom-8 right-8 z-50 px-8 py-4 bg-gradient-to-r from-[#e21b3c] to-[#ff4757] hover:from-[#ff2d4f] hover:to-[#ff6b7a] text-white font-black rounded-2xl shadow-2xl shadow-red-500/40 transition-all hover:scale-110 active:scale-95 text-lg tracking-wide flex items-center gap-3"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Multiplayer
      </button>
    </div>
  );
}
