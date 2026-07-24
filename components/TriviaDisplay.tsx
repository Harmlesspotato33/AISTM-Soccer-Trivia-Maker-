"use client";

import { useState, useEffect } from "react";
import { TriviaQuestion } from "@/app/page";
import { addCoins, recordGame } from "@/lib/accounts";

interface TriviaDisplayProps {
  questions: TriviaQuestion[];
  onFinish: () => void;
  playerName?: string;
}

export default function TriviaDisplay({ questions, onFinish, playerName }: TriviaDisplayProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [showCoinPopup, setShowCoinPopup] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);

  useEffect(() => {
    if (showResults || answered) return;
    
    if (timeLeft === 0) {
      setAnswered(true);
      setLastCorrect(false);
      setTimeout(() => nextQuestion(), 2000);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, showResults, answered]);

  const handleAnswer = async (answer: string) => {
    if (answered || showResults) return;
    
    setAnswered(true);
    setAnswers((prev) => ({ ...prev, [currentQuestion]: answer }));
    
    const isCorrect = answer === questions[currentQuestion].correctAnswer;
    setLastCorrect(isCorrect);
    
    if (isCorrect) {
      setScore((prev) => prev + 1);
      setCoinsEarned((prev) => prev + 100);
      if (playerName) await addCoins(playerName, 100);
      setShowCoinPopup(true);
      setTimeout(() => setShowCoinPopup(false), 1500);
    }

    setTimeout(() => nextQuestion(), 2000);
  };

  const nextQuestion = async () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setTimeLeft(20);
      setAnswered(false);
    } else {
      if (playerName) await recordGame(playerName, score);
      setShowResults(true);
    }
  };

  const skipQuestion = () => {
    if (answered || showResults) return;
    setAnswered(true);
    setLastCorrect(false);
    setTimeout(() => nextQuestion(), 500);
  };

  const resetQuiz = () => {
    onFinish();
  };

  const q = questions[currentQuestion];
  const shapes = ["▲", "◆", "●", "■"];
  const colors = [
    "bg-[#e21b3c]",
    "bg-[#1368ce]",
    "bg-[#d89e00]",
    "bg-[#26890c]",
  ];

  if (showResults) {
    const scorePercent = (score / questions.length) * 100;
    const totalCoins = score * 100;
    return (
      <div className="fixed inset-0 bg-[#f2f2f2] flex flex-col items-center justify-center p-8">
        <div className="text-center space-y-6 max-w-2xl">
          <h2 className="text-6xl font-black text-[#333]">
            {scorePercent === 100 ? "Perfect!" : scorePercent >= 75 ? "Great Job!" : scorePercent >= 50 ? "Good Try!" : "Keep Practicing!"}
          </h2>
          
          <div className="bg-white rounded-3xl shadow-2xl p-12 space-y-6">
            <div className="text-8xl font-black text-[#333]">
              {score} <span className="text-4xl text-gray-400">/ {questions.length}</span>
            </div>
            <p className="text-2xl text-gray-600 font-semibold">
              {Math.round(scorePercent)}% Correct
            </p>
            <div className="bg-gradient-to-r from-yellow-400 to-amber-500 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-center gap-3">
                <span className="text-5xl">🪙</span>
                <div className="text-left">
                  <p className="text-amber-900 text-sm font-bold uppercase">Coins Earned</p>
                  <p className="text-4xl font-black text-amber-950">+{totalCoins}</p>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={resetQuiz}
            className="px-12 py-4 bg-[#46178f] hover:bg-[#5a1eb8] text-white text-xl font-bold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-xl"
          >
            Play Again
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
            <span className="text-gray-500 font-semibold text-lg">seconds</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="bg-gradient-to-r from-yellow-400 to-amber-500 rounded-xl px-5 py-3 shadow-lg flex items-center gap-2">
              <span className="text-2xl">🪙</span>
              <span className="text-2xl font-black text-amber-950">{coinsEarned}</span>
            </div>
            <div className="text-right">
              <div className="text-4xl font-black text-[#333]">
                {currentQuestion + 1}
              </div>
              <div className="text-gray-500 font-semibold">
                of {questions.length}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-2 gap-4">
          {q.options.map((option, idx) => {
            const isSelected = answers[currentQuestion] === option;
            const isCorrect = option === q.correctAnswer;
            const showCorrect = answered && isCorrect;
            const showWrong = answered && isSelected && !isCorrect;

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(option)}
                disabled={answered}
                className={`${colors[idx]} hover:opacity-90 disabled:cursor-not-allowed rounded-xl shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-6 p-8 ${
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
                {showCorrect && (
                  <svg className="w-12 h-12 text-white ml-auto flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                  </svg>
                )}
              </button>
            );
          })}
        </div>

        {!answered && (
          <div className="flex justify-end">
            <button
              onClick={skipQuestion}
              className="px-8 py-3 bg-[#1368ce] hover:bg-[#0f5bb3] text-white font-bold rounded-lg transition-all hover:scale-105 active:scale-95 shadow-lg"
            >
              Skip
            </button>
          </div>
        )}
      </div>

      <div className="bg-white shadow-lg px-8 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="text-lg font-bold text-[#333]">
            Score: <span className="text-[#46178f]">{score}</span>
          </div>
          <div className="text-lg font-bold text-gray-500">
            Question {currentQuestion + 1} of {questions.length}
          </div>
        </div>
      </div>
    </div>
  );
}
