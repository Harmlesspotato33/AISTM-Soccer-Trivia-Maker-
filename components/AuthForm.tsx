"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

interface AuthFormProps {
  onAuthSuccess: (username: string) => void;
}

export default function AuthForm({ onAuthSuccess }: AuthFormProps) {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      setError("Please enter a username");
      return;
    }
    if (trimmed.length < 2) {
      setError("Username must be at least 2 characters");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const { data: existing, error: fetchError } = await supabase
        .from("profiles")
        .select("*")
        .eq("username", trimmed)
        .single();

      if (fetchError && fetchError.code !== "PGRST116") {
        throw fetchError;
      }

      if (existing) {
        onAuthSuccess(trimmed);
      } else {
        const { error: insertError } = await supabase
          .from("profiles")
          .insert({
            username: trimmed,
            coins: 0,
            games_played: 0,
            total_correct: 0,
          });

        if (insertError) throw insertError;
        onAuthSuccess(trimmed);
      }
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#46178f] via-[#6b21a8] to-[#46178f] flex items-center justify-center p-8">
      <div className="bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-3xl p-8 max-w-md w-full space-y-6">
        <div className="text-center">
          <h1 className="text-6xl font-black text-white mb-2">AISTM</h1>
          <p className="text-purple-200 text-lg">Artificial Intelligence Soccer Trivia Maker</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-purple-200 mb-3 uppercase tracking-wider text-center">
              Enter Your Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Your username..."
              className="w-full px-6 py-4 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-4 focus:ring-purple-400/50 text-lg text-center"
            />
          </div>

          {error && (
            <div className="bg-red-500/20 border-2 border-red-500/50 rounded-xl p-4 text-red-200 text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-[#e21b3c] via-[#d89e00] to-[#26890c] text-white font-black rounded-xl text-lg disabled:opacity-50 transition-all hover:scale-105 active:scale-95 shadow-xl"
          >
            {loading ? "Loading..." : "Play"}
          </button>
        </form>

        <p className="text-purple-300/60 text-xs text-center">
          New usernames are automatically created. Existing usernames load your saved coins and stats.
        </p>
      </div>
    </div>
  );
}
