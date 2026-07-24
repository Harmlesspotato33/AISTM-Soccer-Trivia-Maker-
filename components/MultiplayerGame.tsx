"use client";

import { useState, useEffect } from "react";
import { TriviaQuestion } from "@/app/page";
import { addCoins, recordGame } from "@/lib/accounts";

interface MultiplayerGameProps {
  roomCode: string;
  playerName: string;
  questions: TriviaQuestion[];
  onFinish: () => void;
}

export default function MultiplayerGame({ roomCode, playerName, questions, onFinish }: MultiplayerGameProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Record<number, string>>>({});
  const [timeLeft, setTimeLeft] = useState(20);
  const [answered, setAnswered] = useState(false);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [showCoinPopup, setShowCoinPopup] = useState(false);

  const q = questions[currentQuestion];
  const shapes = ["▲", "◆", "●", "■"];
  const colors = ["bg-[#e21b3c]", "bg-[#1368ce]", "bg-[#d89e00]", "bg-[#26890c]"];

  useEffect(() => {
    if (showResults || answered) return;
    
    if (timeLeft === 0) {
      setAnswered(true);
      setTimeout(() => nextQuestion(), 2000);
      return;
    }

    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, showResults, answered]);

  useEffect(() => {
    // Load existing answers from localStorage
    const roomData = localStorage.getItem(`room_${roomCode}`);
    if (roomData) {
      const room = JSON.parse(roomData);
      setAnswers(room.answers || {});
      setScores(room.scores || {});
    }
  }, [roomCode]);

  const handleAnswer = async (answer: string) => {
    if (answered || showResults) return;
    
    setAnswered(true);
    
    const newAnswers = { ...answers, [playerName]: { ...answers[playerName], [currentQuestion]: answer } };
    localStorage.setItem(`room_${roomCode}`, JSON.stringify({
      ...JSON.parse(localStorage.getItem(`room_${roomCode}`) || "{}"),
      answers: newAnswers
    }));
    setAnswers(newAnswers);

    if (answer === q.correctAnswer) {
      const newScores = { ...scores, [playerName]: (scores[playerName] || 0) + 1 };
      localStorage.setItem(`room_${roomCode}`, JSON.stringify({
        ...JSON.parse(localStorage.getItem(`room_${roomCode}`) || "{}"),
        scores: newScores
      }));
      setScores(newScores);
      await addCoins(playerName, 100);
      setCoinsEarned((prev) => prev + 100);
      setShowCoinPopup(true);
      setTimeout(() => setShowCoinPopup(false), 1500);
    }

    setTimeout(() => nextQuestion(), 2000);
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setTimeLeft(20);
      setAnswered(false);
    } else {
      setShowResults(true);
    }
  };

  if (showResults) {
    const sortedScores = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const playerCoins = (scores[playerName] || 0) * 100;
    return (
      <div className="fixed inset-0 bg-[#f2f2f2] flex flex-col items-center justify-center p-8">
        <div className="text-center space-y-6 max-w-2xl">
          <h2 className="text-6xl font-black text-[#333]">Final Results!</h2>
          
          <div className="bg-white rounded-3xl shadow-2xl p-8 space-y-4">
            {sortedScores.map((player, idx) => (
              <div key={player[0]} className={`flex items-center justify-between p-4 rounded-xl ${
                idx === 0 ? "bg-yellow-100" : idx === 1 ? "bg-gray-100" : idx === 2 ? "bg-orange-100" : "bg-white"
              }`}>
                <div className="flex items-center gap-4">
                  <span className="text-3xl font-black text-[#333]">#{idx + 1}</span>
                  <span className="text-xl font-bold text-[#333]">{player[0]}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-gray-500">{player[1] * 100} 🪙</span>
                  <span className="text-2xl font-black text-[#46178f]">{player[1]} pts</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-yellow-400 to-amber-500 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-center gap-3">
              <span className="text-5xl">🪙</span>
              <div className="text-left">
                <p className="text-amber-900 text-sm font-bold uppercase">Your Coins Earned</p>
                <p className="text-4xl font-black text-amber-950">+{playerCoins}</p>
              </div>
            </div>
          </div>

          <button
            onClick={onFinish}
            className="px-12 py-4 bg-[#46178f] hover:bg-[#5a1eb8] text-white text-xl font-bold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-xl"
          >
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#f2f2f2] flex flex-col">
      {showCoinPopup && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-amber-950 font-black text-2xl px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3">
            <span className="text-3xl">🪙</span>
            <span>+100 Coins!</span>
          </div>
        </div>
      )}

      <div className="bg-white shadow-lg px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-black text-[#333] text-center leading-tight">
            {q.question}
          </h2>
        </div>
      </div>

      <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full p-6 gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center text-white text-3xl font-black shadow-lg ${
              timeLeft > 10 ? "bg-[#46178f]" : timeLeft > 5 ? "bg-[#d89e00]" : "bg-[#e21b3c]"
            }`}>
              {timeLeft}
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="bg-gradient-to-r from-yellow-400 to-amber-500 rounded-xl px-5 py-3 shadow-lg flex items-center gap-2">
              <span className="text-2xl"></span>
              <span className="text-2xl font-black text-amber-950">{coinsEarned}</span>
            </div>
            <div className="bg-white rounded-xl shadow-lg px-6 py-3">
              <p className="text-sm text-gray-500">Your Score</p>
              <p className="text-3xl font-black text-[#46178f]">{scores[playerName] || 0}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-2 gap-4">
          {q.options.map((option, idx) => {
            const isSelected = answers[playerName]?.[currentQuestion] === option;
            const isCorrect = option === q.correctAnswer;
            const showCorrect = answered && isCorrect;
            const showWrong = answered && isSelected && !isCorrect;

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(option)}
                disabled={answered}
                className={`${colors[idx]} hover:opacity-90 disabled:cursor-not-allowed rounded-xl shadow-xl transition-all flex items-center gap-6 p-8 ${
                  showCorrect ? "ring-8 ring-white/50 scale-105" : ""
                } ${showWrong ? "opacity-50" : ""}`}
              >
                <div className="bg-white rounded-lg p-4 flex-shrink-0">
                  <span className={`text-4xl font-black ${colors[idx].replace("bg-", "text-")}`}>
                    {shapes[idx]}
                  </span>
                </div>
                <span className="text-white text-2xl md:text-3xl font-black text-left leading-tight">
                  {option}
                </span>
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-xl shadow-lg p-4">
          <p className="font-bold text-[#333] mb-2">Players:</p>
          <div className="flex flex-wrap gap-2">
            {Object.keys(answers).map((player) => (
              <div key={player} className={`px-3 py-1 rounded-lg text-sm font-bold ${
                answers[player][currentQuestion] ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
              }`}>
                {player} {answers[player][currentQuestion] && "✓"}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
