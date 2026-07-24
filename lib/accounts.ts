import { supabase } from "./supabase";

export interface PlayerAccount {
  id: string;
  username: string;
  coins: number;
  games_played: number;
  total_correct: number;
}

export async function getProfile(username: string): Promise<PlayerAccount | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    username: data.username,
    coins: data.coins || 0,
    games_played: data.games_played || 0,
    total_correct: data.total_correct || 0,
  };
}

export async function createProfile(username: string): Promise<PlayerAccount | null> {
  const { data, error } = await supabase
    .from("profiles")
    .insert({ username })
    .select()
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    username: data.username,
    coins: 0,
    games_played: 0,
    total_correct: 0,
  };
}

export async function addCoins(username: string, amount: number): Promise<PlayerAccount | null> {
  const profile = await getProfile(username);
  if (!profile) return null;

  const newCoins = profile.coins + amount;

  const { data, error } = await supabase
    .from("profiles")
    .update({ coins: newCoins })
    .eq("username", username)
    .select()
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    username: data.username,
    coins: data.coins,
    games_played: data.games_played,
    total_correct: data.total_correct,
  };
}

export async function recordGame(username: string, correctAnswers: number): Promise<PlayerAccount | null> {
  const profile = await getProfile(username);
  if (!profile) return null;

  const { data, error } = await supabase
    .from("profiles")
    .update({
      games_played: (profile.games_played || 0) + 1,
      total_correct: (profile.total_correct || 0) + correctAnswers,
    })
    .eq("username", username)
    .select()
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    username: data.username,
    coins: data.coins,
    games_played: data.games_played,
    total_correct: data.total_correct,
  };
}

export async function getLeaderboard(): Promise<PlayerAccount[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("coins", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Failed to fetch leaderboard:", error);
    return [];
  }

  return (data || []).map((p: any) => ({
    id: p.id,
    username: p.username,
    coins: p.coins || 0,
    games_played: p.games_played || 0,
    total_correct: p.total_correct || 0,
  }));
}
