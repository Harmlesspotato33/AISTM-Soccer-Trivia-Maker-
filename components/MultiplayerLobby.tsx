"use client";

import { useState, useEffect } from "react";

interface MultiplayerLobbyProps {
  onBack: () => void;
  onStartGame: (roomCode: string, playerName: string) => void;
  playerName?: string;
}

export default function MultiplayerLobby({ onBack, onStartGame, playerName: initialName }: MultiplayerLobbyProps) {
  const [mode, setMode] = useState<"menu" | "create" | "join">("menu");
  const [roomCode, setRoomCode] = useState("");
  const [playerName, setPlayerName] = useState(initialName || "");
  const [players, setPlayers] = useState<string[]>([]);
  const [isHost, setIsHost] = useState(false);

  const generateRoomCode = () => {
    return Math.random().toString(36).substring(2, 6).toUpperCase();
  };

  const handleCreateRoom = () => {
    const code = generateRoomCode();
    setRoomCode(code);
    setIsHost(true);
    setPlayers([playerName || "Player 1"]);
    
    // Store room in localStorage
    localStorage.setItem(`room_${code}`, JSON.stringify({
      host: playerName || "Player 1",
      players: [playerName || "Player 1"],
      status: "waiting"
    }));
  };

  const handleJoinRoom = () => {
    const roomData = localStorage.getItem(`room_${roomCode}`);
    if (roomData) {
      const room = JSON.parse(roomData);
      if (room.status === "waiting") {
        room.players.push(playerName || `Player ${room.players.length + 1}`);
        localStorage.setItem(`room_${roomCode}`, JSON.stringify(room));
        setPlayers(room.players);
      }
    }
  };

  const handleStartGame = () => {
    onStartGame(roomCode, playerName);
  };

  useEffect(() => {
    if (roomCode && isHost) {
      const interval = setInterval(() => {
        const roomData = localStorage.getItem(`room_${roomCode}`);
        if (roomData) {
          const room = JSON.parse(roomData);
          setPlayers(room.players);
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [roomCode, isHost]);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#46178f] via-[#6b21a8] to-[#46178f] flex items-center justify-center p-8">
      <div className="bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-3xl p-8 max-w-2xl w-full space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-4xl font-black text-white">Multiplayer</h2>
          <button
            onClick={onBack}
            className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all"
          >
            Back
          </button>
        </div>

        {mode === "menu" && (
          <div className="space-y-4">
            <button
              onClick={() => setMode("create")}
              className="w-full py-6 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 text-white font-black rounded-2xl text-xl transition-all hover:scale-105 active:scale-95 shadow-xl"
            >
              Create Room
            </button>
            <button
              onClick={() => setMode("join")}
              className="w-full py-6 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-400 hover:to-cyan-400 text-white font-black rounded-2xl text-xl transition-all hover:scale-105 active:scale-95 shadow-xl"
            >
              Join Room
            </button>
          </div>
        )}

        {mode === "create" && (
          <div className="space-y-4">
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-6 py-4 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-4 focus:ring-purple-400/50 text-lg"
            />
            {!roomCode ? (
              <button
                onClick={handleCreateRoom}
                disabled={!playerName.trim()}
                className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-black rounded-xl text-lg disabled:opacity-50"
              >
                Create Room
              </button>
            ) : (
              <div className="space-y-4">
                <div className="bg-white/20 rounded-2xl p-6 text-center">
                  <p className="text-purple-200 text-sm mb-2">Room Code</p>
                  <p className="text-5xl font-black text-white tracking-widest">{roomCode}</p>
                  <p className="text-purple-200 text-sm mt-3">Share this code with friends!</p>
                </div>
                <div className="bg-white/10 rounded-xl p-4">
                  <p className="text-white font-bold mb-2">Players ({players.length}):</p>
                  <div className="space-y-1">
                    {players.map((player, idx) => (
                      <div key={idx} className="text-purple-200 flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                        {player} {idx === 0 && <span className="text-xs text-yellow-400">(Host)</span>}
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  onClick={handleStartGame}
                  disabled={players.length < 2}
                  className="w-full py-4 bg-gradient-to-r from-[#e21b3c] to-[#ff4757] text-white font-black rounded-xl text-lg disabled:opacity-50"
                >
                  Start Game ({players.length} players)
                </button>
              </div>
            )}
          </div>
        )}

        {mode === "join" && (
          <div className="space-y-4">
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-6 py-4 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-4 focus:ring-purple-400/50 text-lg"
            />
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter room code"
              maxLength={4}
              className="w-full px-6 py-4 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-4 focus:ring-purple-400/50 text-lg text-center tracking-widest"
            />
            <button
              onClick={handleJoinRoom}
              disabled={!playerName.trim() || roomCode.length !== 4}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-black rounded-xl text-lg disabled:opacity-50"
            >
              Join Room
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
