"use client";

import { useState, useEffect } from "react";
import TriviaForm from "@/components/TriviaForm";
import TriviaDisplay from "@/components/TriviaDisplay";
import MultiplayerLobby from "@/components/MultiplayerLobby";
import MultiplayerGame from "@/components/MultiplayerGame";
import AuthForm from "@/components/AuthForm";
import { getProfile, addCoins, recordGame, getLeaderboard, PlayerAccount } from "@/lib/accounts";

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
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboard] = useState<PlayerAccount[]>([]);
  const [user, setUser] = useState<PlayerAccount | null>(null);
  const [multiplayerState, setMultiplayerState] = useState<{
    roomCode: string;
    playerName: string;
    questions: TriviaQuestion[];
  } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("aistm_username");
    if (saved) {
      getProfile(saved).then((profile) => {
        if (profile) setUser(profile);
        else localStorage.removeItem("aistm_username");
      });
    }
  }, []);

  const handleAuthSuccess = async (username: string) => {
    localStorage.setItem("aistm_username", username);
    const profile = await getProfile(username);
    if (profile) setUser(profile);
  };

  const handleSignOut = () => {
    localStorage.removeItem("aistm_username");
    setUser(null);
    setTrivia([]);
  };

  const refreshProfile = async () => {
    if (user) {
      const profile = await getProfile(user.username);
      if (profile) setUser(profile);
    }
  };

  const handleGenerate = async (topic: string, difficulty: string, count: number) => {
    if (!user) {
      setError("Please log in first!");
      return;
    }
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

  const handleStartMultiplayer = async (roomCode: string, name: string) => {
    const finalName = name || user?.username || "Player";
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
        playerName: finalName,
        questions: data.questions
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = async () => {
    setTrivia([]);
    await refreshProfile();
  };

  const openLeaderboard = async () => {
    const players = await getLeaderboard();
    setLeaderboard(players);
    setShowLeaderboard(true);
  };

  if (!user) {
    return <AuthForm onAuthSuccess={handleAuthSuccess} />;
  }

  if (multiplayerState) {
    return (
      <MultiplayerGame
        roomCode={multiplayerState.roomCode}
        playerName={multiplayerState.playerName}
        questions={multiplayerState.questions}
        onFinish={async () => {
          setMultiplayerState(null);
          await refreshProfile();
        }}
      />
    );
  }

  if (showMultiplayer) {
    return (
      <MultiplayerLobby
        onBack={() => setShowMultiplayer(false)}
        onStartGame={handleStartMultiplayer}
        playerName={user.username}
      />
    );
  }

  if (showLeaderboard) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-[#46178f] via-[#6b21a8] to-[#46178f] flex items-center justify-center p-8">
        <div className="bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-3xl p-8 max-w-2xl w-full space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-4xl font-black text-white">Leaderboard</h2>
            <button
              onClick={() => setShowLeaderboard(false)}
              className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all"
            >
              Back
            </button>
          </div>
          <div className="space-y-3">
            {leaderboard.length === 0 && (
              <p className="text-purple-200 text-center py-8">No players yet. Start playing!</p>
            )}
            {leaderboard.map((p, idx) => (
              <div key={p.id} className={`flex items-center justify-between p-4 rounded-xl ${
                p.username === user.username ? "bg-purple-500/30 border-2 border-purple-400/50" :
                idx === 0 ? "bg-yellow-500/20 border-2 border-yellow-400/50" :
                idx === 1 ? "bg-gray-400/20 border-2 border-gray-300/50" :
                idx === 2 ? "bg-orange-600/20 border-2 border-orange-500/50" :
                "bg-white/5 border-2 border-white/10"
              }`}>
                <div className="flex items-center gap-4">
                  <span className="text-2xl font-black text-white w-8">#{idx + 1}</span>
                  <span className="text-xl font-bold text-white">{p.username}</span>
                  {p.username === user.username && <span className="text-xs text-purple-300">(You)</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🪙</span>
                  <span className="text-2xl font-black text-yellow-400">{p.coins}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (trivia.length > 0) {
    return <TriviaDisplay questions={trivia} onFinish={handleFinish} playerName={user.username} />;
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

          <div className="flex items-center gap-4 flex-wrap justify-center">
            <div className="bg-gradient-to-r from-yellow-400 to-amber-500 rounded-2xl px-6 py-3 shadow-lg flex items-center gap-3">
              <span className="text-3xl">🪙</span>
              <div>
                <p className="text-amber-900 text-xs font-bold uppercase">{user.username}</p>
                <p className="text-2xl font-black text-amber-950">{user.coins} coins</p>
              </div>
            </div>
            <button
              onClick={openLeaderboard}
              className="bg-white/10 hover:bg-white/20 border-2 border-white/20 text-white font-bold px-5 py-3 rounded-xl transition-all hover:scale-105 active:scale-95"
            >
              🏆 Leaderboard
            </button>
            <button
              onClick={handleSignOut}
              className="bg-red-500/20 hover:bg-red-500/30 border-2 border-red-500/30 text-red-200 font-bold px-5 py-3 rounded-xl transition-all hover:scale-105 active:scale-95"
            >
              Sign Out
            </button>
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
