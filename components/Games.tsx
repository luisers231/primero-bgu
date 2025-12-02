import React, { useState, useEffect } from 'react';
import { GameType, GeneratedContent, QuizQuestion, Topic } from '../types';
import NeonButton from './NeonButton';
import { Loader2, X, Check, Brain, Users, Grid, ShieldAlert } from 'lucide-react';
import { generateGameData } from '../services/geminiService';

interface GamesProps {
  topic: Topic;
  gameType: GameType;
  onBack: () => void;
}

const Games: React.FC<GamesProps> = ({ topic, gameType, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [gameData, setGameData] = useState<GeneratedContent | null>(null);

  useEffect(() => {
    const loadGame = async () => {
      setLoading(true);
      try {
        const data = await generateGameData(topic, gameType);
        setGameData(data);
      } catch (error) {
        console.error("Error loading game:", error);
      } finally {
        setLoading(false);
      }
    };
    loadGame();
  }, [topic, gameType]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Loader2 className="w-16 h-16 text-cyan-400 animate-spin mb-4" />
        <p className="text-cyan-400 font-display animate-pulse">Cargando Módulo de Juego...</p>
      </div>
    );
  }

  if (!gameData) return <div className="text-red-500 text-center">Error al cargar datos del juego.</div>;

  return (
    <div className="w-full max-w-6xl mx-auto p-4 animate-fadeIn">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-display text-cyan-400 uppercase tracking-widest glow-text">
          {gameType === GameType.HANGMAN && "Ahorcado Cuántico"}
          {gameType === GameType.TICTACTOE && "Tres en Raya Bio-Tech"}
          {gameType === GameType.JEOPARDY && "Jeopardy Científico"}
          {gameType === GameType.FAMILY_FEUD && "100 Galileanos Dicen"}
        </h2>
        <NeonButton onClick={onBack} variant="danger" className="text-sm px-3 py-1">Salir</NeonButton>
      </div>

      <div className="glass-panel p-6 rounded-lg min-h-[500px]">
        {gameType === GameType.HANGMAN && gameData.hangmanWords && <Hangman words={gameData.hangmanWords} />}
        {gameType === GameType.TICTACTOE && gameData.ticTacToeQuestions && <TicTacToe questions={gameData.ticTacToeQuestions} />}
        {gameType === GameType.JEOPARDY && gameData.jeopardy && <Jeopardy categories={gameData.jeopardy} />}
        {gameType === GameType.FAMILY_FEUD && gameData.familyFeud && <FamilyFeud rounds={gameData.familyFeud} />}
      </div>
    </div>
  );
};

// --- Sub-Games ---

const Hangman: React.FC<{ words: { word: string; hint: string }[] }> = ({ words }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [mistakes, setMistakes] = useState(0);
  
  const currentWordObj = words[currentIndex];
  const word = currentWordObj.word.toUpperCase();
  const maxMistakes = 6;
  const alphabet = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");

  const isWinner = word.split("").every(char => char === " " || guessed.has(char));
  const isLoser = mistakes >= maxMistakes;

  const handleGuess = (letter: string) => {
    if (isWinner || isLoser || guessed.has(letter)) return;
    setGuessed(prev => new Set(prev).add(letter));
    if (!word.includes(letter)) setMistakes(prev => prev + 1);
  };

  const nextWord = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setGuessed(new Set());
      setMistakes(0);
    }
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="text-xl text-fuchsia-300 font-sans italic">Pista: {currentWordObj.hint}</div>
      
      <div className="flex gap-2 flex-wrap justify-center">
        {word.split("").map((char, i) => (
          <div key={i} className={`w-10 h-12 border-b-2 ${char === " " ? "border-transparent" : "border-cyan-400"} flex items-center justify-center text-2xl font-display text-white`}>
            {char === " " ? " " : (guessed.has(char) || isLoser ? char : "")}
          </div>
        ))}
      </div>

      <div className="text-red-400 font-display">Intentos fallidos: {mistakes} / {maxMistakes}</div>

      {isWinner && (
         <div className="flex flex-col items-center gap-4">
           <div className="text-green-400 text-2xl font-bold animate-bounce">¡Correcto!</div>
           <NeonButton onClick={nextWord} disabled={currentIndex >= words.length -1}>Siguiente Palabra</NeonButton>
         </div>
      )}
      {isLoser && (
         <div className="flex flex-col items-center gap-4">
           <div className="text-red-500 text-2xl font-bold">¡Fin del Juego! La palabra era: {word}</div>
           <NeonButton onClick={nextWord} disabled={currentIndex >= words.length -1}>Siguiente Palabra</NeonButton>
         </div>
      )}

      <div className="grid grid-cols-7 gap-2 max-w-lg">
        {alphabet.map(letter => (
          <button
            key={letter}
            disabled={guessed.has(letter) || isWinner || isLoser}
            onClick={() => handleGuess(letter)}
            className={`p-2 rounded font-bold transition-colors ${
              guessed.has(letter) 
                ? "bg-slate-800 text-slate-600 cursor-not-allowed" 
                : "bg-cyan-900/30 text-cyan-300 hover:bg-cyan-500 hover:text-white border border-cyan-800"
            }`}
          >
            {letter}
          </button>
        ))}
      </div>
    </div>
  );
};

const TicTacToe: React.FC<{ questions: QuizQuestion[] }> = ({ questions }) => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const [currentQ, setCurrentQ] = useState<QuizQuestion | null>(null);

  const calculateWinner = (squares: any[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  const winner = calculateWinner(board);

  const handleSquareClick = (i: number) => {
    if (board[i] || winner || modalOpen) return;
    setPendingIndex(i);
    setCurrentQ(questions[Math.floor(Math.random() * questions.length)]);
    setModalOpen(true);
  };

  const handleAnswer = (correct: boolean) => {
    setModalOpen(false);
    if (correct && pendingIndex !== null) {
      const newBoard = [...board];
      newBoard[pendingIndex] = xIsNext ? 'X' : 'O';
      setBoard(newBoard);
      setXIsNext(!xIsNext);
    } else {
      // Wrong answer passes turn? Or just does nothing? Let's pass turn.
      setXIsNext(!xIsNext);
    }
    setPendingIndex(null);
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="text-2xl font-display text-cyan-400">
        {winner ? `Ganador: ${winner}` : `Turno: ${xIsNext ? 'X (Jugador 1)' : 'O (Jugador 2)'}`}
      </div>
      
      <div className="grid grid-cols-3 gap-2 bg-slate-800 p-2 rounded-lg">
        {board.map((cell, i) => (
          <button
            key={i}
            onClick={() => handleSquareClick(i)}
            className="w-24 h-24 bg-slate-900 border border-slate-700 flex items-center justify-center text-4xl font-display text-white hover:bg-slate-800"
          >
            {cell === 'X' && <span className="text-cyan-400">X</span>}
            {cell === 'O' && <span className="text-fuchsia-400">O</span>}
          </button>
        ))}
      </div>

      <NeonButton onClick={() => setBoard(Array(9).fill(null))}>Reiniciar Tablero</NeonButton>

      {modalOpen && currentQ && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-cyan-500 p-6 rounded-lg max-w-lg w-full">
            <h3 className="text-xl text-white mb-4">Pregunta para marcar la casilla</h3>
            <p className="mb-4 text-cyan-100">{currentQ.question}</p>
            <div className="grid gap-2">
              {currentQ.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx === currentQ.correctAnswer)}
                  className="p-3 text-left bg-slate-800 hover:bg-cyan-900/50 border border-slate-700 rounded text-sm transition-colors"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Jeopardy: React.FC<{ categories: any[] }> = ({ categories }) => {
  const [activeQ, setActiveQ] = useState<any | null>(null);
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const handleSelect = (catIndex: number, qIndex: number, q: any) => {
    if (answered.has(`${catIndex}-${qIndex}`)) return;
    setActiveQ({ ...q, id: `${catIndex}-${qIndex}` });
    setShowAnswer(false);
  };

  const handleComplete = (correct: boolean) => {
    if (correct) setScore(s => s + activeQ.points);
    else setScore(s => s - activeQ.points);
    setAnswered(prev => new Set(prev).add(activeQ.id));
    setActiveQ(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="text-3xl font-display text-center text-yellow-400 mb-4">Puntaje: ${score}</div>
      
      {!activeQ ? (
        <div className="grid grid-cols-5 gap-4 flex-1">
          {categories.map((cat, cIdx) => (
            <div key={cIdx} className="flex flex-col gap-2">
              <div className="bg-blue-900/50 p-2 text-center font-bold text-xs md:text-sm h-16 flex items-center justify-center border border-blue-500 text-white uppercase break-words">
                {cat.category}
              </div>
              {cat.questions.map((q: any, qIdx: number) => (
                <button
                  key={qIdx}
                  disabled={answered.has(`${cIdx}-${qIdx}`)}
                  onClick={() => handleSelect(cIdx, qIdx, q)}
                  className={`h-16 flex items-center justify-center font-display text-xl font-bold border border-blue-700 transition-all
                    ${answered.has(`${cIdx}-${qIdx}`) ? 'bg-slate-900 text-slate-700' : 'bg-blue-950 text-yellow-400 hover:bg-blue-800 hover:scale-105'}
                  `}
                >
                  {answered.has(`${cIdx}-${qIdx}`) ? '' : `$${q.points}`}
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center flex-1 animate-fadeIn gap-6">
          <div className="text-4xl font-display text-yellow-400">${activeQ.points}</div>
          <div className="text-2xl text-white text-center max-w-2xl">{activeQ.question}</div>
          
          {showAnswer ? (
             <div className="text-xl text-green-400 text-center animate-pulse">{activeQ.answer}</div>
          ) : (
            <NeonButton onClick={() => setShowAnswer(true)}>Ver Respuesta</NeonButton>
          )}

          {showAnswer && (
            <div className="flex gap-4">
              <NeonButton variant="green" onClick={() => handleComplete(true)}>Correcto (+pts)</NeonButton>
              <NeonButton variant="danger" onClick={() => handleComplete(false)}>Incorrecto (-pts)</NeonButton>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const FamilyFeud: React.FC<{ rounds: any[] }> = ({ rounds }) => {
  const [currentRound, setCurrentRound] = useState(0);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [scores, setScores] = useState({ A: 0, B: 0 });
  const [currentTeam, setCurrentTeam] = useState<'A' | 'B'>('A');
  const [strikes, setStrikes] = useState(0);

  const roundData = rounds[currentRound];
  const maxStrikes = 3;

  const revealAnswer = (index: number) => {
    if (revealed.has(index)) return;
    setRevealed(prev => new Set(prev).add(index));
    const points = roundData.answers[index].points;
    setScores(prev => ({ ...prev, [currentTeam]: prev[currentTeam] + points }));
  };

  const addStrike = () => {
    setStrikes(s => Math.min(s + 1, maxStrikes));
    if (strikes >= 2) {
      // Switch team logic manually in this simplified version
    }
  };

  const nextRound = () => {
    if (currentRound < rounds.length - 1) {
      setCurrentRound(p => p + 1);
      setRevealed(new Set());
      setStrikes(0);
    }
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex justify-between items-center text-3xl font-display px-8">
        <div className={`text-cyan-400 ${currentTeam === 'A' ? 'animate-pulse' : 'opacity-50'}`}>Equipo A: {scores.A}</div>
        <button onClick={() => setCurrentTeam(currentTeam === 'A' ? 'B' : 'A')} className="text-xs border border-white/20 p-2 rounded">Cambiar Turno</button>
        <div className={`text-fuchsia-400 ${currentTeam === 'B' ? 'animate-pulse' : 'opacity-50'}`}>Equipo B: {scores.B}</div>
      </div>

      <div className="text-center text-2xl text-white font-bold my-4 bg-slate-800 py-4 rounded border-y border-slate-600">
        "{roundData.question}"
      </div>

      <div className="flex justify-center mb-4">
        {[...Array(strikes)].map((_, i) => (
           <X key={i} className="w-12 h-12 text-red-500" />
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto w-full">
        {roundData.answers.map((ans: any, idx: number) => (
          <div key={idx} className="h-16 flex border-2 border-slate-600 rounded bg-black overflow-hidden relative group">
            
            {/* Hidden State */}
            <div 
              className={`absolute inset-0 bg-blue-900 flex items-center justify-center text-3xl font-bold font-display text-white z-20 cursor-pointer transition-transform duration-700
                ${revealed.has(idx) ? 'rotate-x-90 opacity-0 pointer-events-none' : 'hover:bg-blue-800'}`}
              onClick={() => revealAnswer(idx)}
              style={{ transformOrigin: 'bottom' }} // Simple flip effect
            >
              {idx + 1}
            </div>

            {/* Revealed State */}
            <div className="flex w-full h-full items-center px-4 bg-gradient-to-r from-blue-950 to-slate-900 z-10">
              <span className="flex-1 text-lg font-bold uppercase">{ans.text}</span>
              <span className="border-l-2 border-slate-600 pl-4 text-2xl font-display text-cyan-400">{ans.points}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-4 mt-auto">
        <NeonButton variant="danger" onClick={addStrike} disabled={strikes >= 3}>X (Strike)</NeonButton>
        <NeonButton variant="blue" onClick={nextRound} disabled={currentRound >= rounds.length - 1}>Siguiente Ronda</NeonButton>
      </div>
    </div>
  );
};

export default Games;
