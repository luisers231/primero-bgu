import React, { useState } from 'react';
import { AppMode, Topic, GameType, ActivityItem, QuizQuestion } from './types';
import { generateActivities, generateQuiz } from './services/geminiService';
import NeonButton from './components/NeonButton';
import Games from './components/Games';
import { Atom, Microscope, Dna, Rocket, Gamepad2, BrainCircuit, ArrowLeft, Loader2, CheckCircle2, XCircle, Grid, Users } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [selectedGame, setSelectedGame] = useState<GameType | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Quiz State
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const handleTopicSelect = (topic: Topic) => {
    setSelectedTopic(topic);
    setMode(AppMode.TOPIC_MENU);
  };

  const loadActivities = async () => {
    if (!selectedTopic) return;
    setLoading(true);
    try {
      const data = await generateActivities(selectedTopic);
      if (data.activities) setActivities(data.activities);
      setMode(AppMode.ACTIVITIES);
    } catch (e) {
      alert("Error generating content. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadQuiz = async () => {
    if (!selectedTopic) return;
    setLoading(true);
    setCurrentQuizIndex(0);
    setQuizScore(0);
    setQuizFinished(false);
    try {
      const data = await generateQuiz(selectedTopic);
      if (data.quiz) setQuizQuestions(data.quiz);
      setMode(AppMode.QUIZ);
    } catch (e) {
      alert("Error generating quiz.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuizAnswer = (optionIndex: number) => {
    const isCorrect = quizQuestions[currentQuizIndex].correctAnswer === optionIndex;
    if (isCorrect) setQuizScore(s => s + 1);
    
    setTimeout(() => {
      if (currentQuizIndex < quizQuestions.length - 1) {
        setCurrentQuizIndex(i => i + 1);
      } else {
        setQuizFinished(true);
      }
    }, 500);
  };

  const renderHome = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center space-y-8 animate-fadeIn">
      <div className="relative">
        <div className="absolute inset-0 blur-3xl bg-cyan-500/20 rounded-full"></div>
        <h1 className="relative text-5xl md:text-7xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 mb-2">
          GALILEO SCI-LAB
        </h1>
        <p className="text-xl text-slate-400 font-light tracking-widest">PLATAFORMA INTERACTIVA DE CIENCIAS NATURALES</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl">
        {Object.values(Topic).map((topic) => (
          <button
            key={topic}
            onClick={() => handleTopicSelect(topic)}
            className="group relative overflow-hidden p-6 glass-panel rounded-xl hover:bg-slate-800/80 transition-all duration-300 text-left border border-slate-700 hover:border-cyan-400"
          >
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-30 transition-opacity">
              <Atom size={60} />
            </div>
            <h3 className="text-xl font-bold text-cyan-100 group-hover:text-cyan-400 font-display mb-2">{topic}</h3>
            <div className="h-1 w-10 bg-fuchsia-500 group-hover:w-full transition-all duration-500"></div>
          </button>
        ))}
      </div>
      
      <footer className="absolute bottom-4 text-xs text-slate-600 font-mono">
        Desarrollador: Luis Munoz Soto | System v2.5.0
      </footer>
    </div>
  );

  const renderTopicMenu = () => (
    <div className="flex flex-col items-center min-h-screen p-8 max-w-4xl mx-auto space-y-12 animate-fadeIn">
      <div className="w-full flex justify-start">
        <NeonButton onClick={() => setMode(AppMode.HOME)} variant="blue" className="gap-2 flex items-center">
          <ArrowLeft size={16} /> Volver
        </NeonButton>
      </div>

      <div className="text-center space-y-4">
        <h2 className="text-4xl md:text-5xl font-display text-white uppercase glow-text">{selectedTopic}</h2>
        <div className="h-px w-32 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mx-auto"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
        <div className="glass-panel p-8 rounded-2xl flex flex-col items-center text-center gap-6 hover:border-green-400 transition-colors">
          <BrainCircuit size={48} className="text-green-400" />
          <h3 className="text-2xl font-display text-white">Aprendizaje</h3>
          <p className="text-slate-400 text-sm">Explora 10 actividades interactivas y definiciones clave.</p>
          <NeonButton onClick={loadActivities} variant="green" fullWidth disabled={loading}>
            {loading ? <Loader2 className="animate-spin mx-auto"/> : "Iniciar Módulo"}
          </NeonButton>
        </div>

        <div className="glass-panel p-8 rounded-2xl flex flex-col items-center text-center gap-6 hover:border-fuchsia-400 transition-colors">
          <Dna size={48} className="text-fuchsia-400" />
          <h3 className="text-2xl font-display text-white">Quiz Evaluativo</h3>
          <p className="text-slate-400 text-sm">Prueba tus conocimientos con 20 preguntas desafiantes.</p>
          <NeonButton onClick={loadQuiz} variant="purple" fullWidth disabled={loading}>
             {loading ? <Loader2 className="animate-spin mx-auto"/> : "Comenzar Quiz"}
          </NeonButton>
        </div>

        <div className="glass-panel p-8 rounded-2xl flex flex-col items-center text-center gap-6 hover:border-cyan-400 transition-colors">
          <Gamepad2 size={48} className="text-cyan-400" />
          <h3 className="text-2xl font-display text-white">Zona de Juegos</h3>
          <p className="text-slate-400 text-sm">Ahorcado, Tic-Tac-Toe, Jeopardy y más.</p>
          <NeonButton onClick={() => setMode(AppMode.GAMES_MENU)} variant="blue" fullWidth>
            Entrar a la Arena
          </NeonButton>
        </div>
      </div>
    </div>
  );

  const renderActivities = () => (
    <div className="p-6 max-w-5xl mx-auto min-h-screen flex flex-col animate-fadeIn">
      <div className="flex justify-between items-center mb-8">
        <NeonButton onClick={() => setMode(AppMode.TOPIC_MENU)} variant="blue" className="text-sm">Regresar</NeonButton>
        <h2 className="text-2xl font-display text-green-400">ACTIVIDADES DE APRENDIZAJE</h2>
      </div>

      <div className="grid gap-6">
        {activities.map((act, idx) => (
          <div key={idx} className="glass-panel p-6 rounded-lg border-l-4 border-l-green-400 hover:bg-slate-800/50 transition-all">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xl font-bold text-white font-display">#{idx + 1} {act.title}</h3>
            </div>
            <p className="text-slate-300 mb-4 italic border-b border-slate-700 pb-2">{act.definition}</p>
            
            <details className="group">
              <summary className="cursor-pointer text-cyan-400 font-bold list-none flex items-center gap-2">
                <span className="bg-cyan-900/50 px-2 py-1 rounded text-xs">INTERACCIÓN</span>
                {act.interactiveQuestion}
              </summary>
              <div className="mt-3 p-3 bg-slate-900/80 rounded border border-slate-700 text-green-300 text-sm animate-fadeIn">
                <span className="font-bold">Respuesta:</span> {act.answer}
              </div>
            </details>
          </div>
        ))}
      </div>
    </div>
  );

  const renderQuiz = () => {
    if (quizFinished) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-8 animate-fadeIn">
          <h2 className="text-5xl font-display text-white">RESULTADOS</h2>
          <div className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-500 to-cyan-500">
            {quizScore} / {quizQuestions.length}
          </div>
          <p className="text-slate-400">
            {quizScore > 15 ? "¡Excelente! Eres un maestro de la ciencia." : "Sigue estudiando, padawan."}
          </p>
          <NeonButton onClick={() => setMode(AppMode.TOPIC_MENU)} fullWidth>Volver al Menú</NeonButton>
        </div>
      );
    }

    const currentQ = quizQuestions[currentQuizIndex];

    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 animate-fadeIn">
        <div className="w-full max-w-3xl glass-panel p-8 rounded-2xl border-t-4 border-t-fuchsia-500">
          <div className="flex justify-between text-slate-400 mb-6 font-mono text-sm">
            <span>PREGUNTA {currentQuizIndex + 1} DE {quizQuestions.length}</span>
            <span>SCORE: {quizScore}</span>
          </div>

          <h3 className="text-2xl font-bold text-white mb-8">{currentQ.question}</h3>

          <div className="space-y-3">
            {currentQ.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleQuizAnswer(idx)}
                className="w-full text-left p-4 rounded bg-slate-800 border border-slate-700 text-slate-200 hover:bg-fuchsia-900/30 hover:border-fuchsia-500 hover:text-white transition-all duration-200"
              >
                <span className="font-bold text-fuchsia-400 mr-3">{String.fromCharCode(65 + idx)}.</span>
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderGamesMenu = () => (
    <div className="flex flex-col items-center min-h-screen p-8 max-w-5xl mx-auto space-y-12 animate-fadeIn">
      <div className="w-full flex justify-start">
        <NeonButton onClick={() => setMode(AppMode.TOPIC_MENU)} variant="blue" className="gap-2 flex items-center">
          <ArrowLeft size={16} /> Volver al Tema
        </NeonButton>
      </div>

      <h2 className="text-4xl font-display text-center text-cyan-400">SELECCIONA UN DESAFÍO</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
        {[
          { id: GameType.HANGMAN, name: 'Ahorcado Cuántico', icon: BrainCircuit, color: 'text-green-400' },
          { id: GameType.TICTACTOE, name: 'Tic-Tac-Toe Bio', icon: Grid, color: 'text-fuchsia-400' },
          { id: GameType.JEOPARDY, name: 'Jeopardy Lab', icon: Microscope, color: 'text-yellow-400' },
          { id: GameType.FAMILY_FEUD, name: '100 Galileanos', icon: Users, color: 'text-cyan-400' },
        ].map((game) => (
          <button
            key={game.id}
            onClick={() => {
              setSelectedGame(game.id);
              setMode(AppMode.GAME_PLAY);
            }}
            className="glass-panel p-8 rounded-xl flex items-center gap-6 hover:bg-slate-800 transition-all group"
          >
            <game.icon size={40} className={`${game.color} group-hover:scale-110 transition-transform`} />
            <span className="text-2xl font-display text-white uppercase">{game.name}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-200 font-sans selection:bg-cyan-500/30">
      {mode === AppMode.HOME && renderHome()}
      {mode === AppMode.TOPIC_MENU && renderTopicMenu()}
      {mode === AppMode.ACTIVITIES && renderActivities()}
      {mode === AppMode.QUIZ && renderQuiz()}
      {mode === AppMode.GAMES_MENU && renderGamesMenu()}
      {mode === AppMode.GAME_PLAY && selectedTopic && selectedGame && (
        <Games 
          topic={selectedTopic} 
          gameType={selectedGame} 
          onBack={() => setMode(AppMode.GAMES_MENU)} 
        />
      )}
    </div>
  );
};

export default App;