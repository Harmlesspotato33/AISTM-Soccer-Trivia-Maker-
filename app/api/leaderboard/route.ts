import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("coins", { ascending: false })
      .limit(100);
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const players = (data || []).map((p: any) => ({
      id: p.id,
      username: p.username,
      coins: p.coins || 0,
      games_played: p.games_played || 0,
      total_correct: p.total_correct || 0,
    }));

    return NextResponse.json({ players });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}
