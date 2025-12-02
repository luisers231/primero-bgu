export enum AppMode {
  HOME = 'HOME',
  TOPIC_MENU = 'TOPIC_MENU',
  ACTIVITIES = 'ACTIVITIES',
  QUIZ = 'QUIZ',
  GAMES_MENU = 'GAMES_MENU',
  GAME_PLAY = 'GAME_PLAY'
}

export enum GameType {
  HANGMAN = 'HANGMAN',
  TICTACTOE = 'TICTACTOE',
  JEOPARDY = 'JEOPARDY',
  FAMILY_FEUD = 'FAMILY_FEUD'
}

export enum Topic {
  ABIOGENESIS = 'Abiogénesis',
  METODO_CIENTIFICO = 'Pasos del Método Científico',
  MICROSCOPIA = 'Microscopía',
  TEORIA_FIJISTA = 'Teoría Fijista',
  TEORIA_CREACIONISTA = 'Teoría Creacionista',
  TEORIA_EVOLUTIVA = 'Teoría Evolutiva',
  FRANCESCO_REDI = 'Francesco Redi',
  VAN_HELMONT = 'Jan Baptista van Helmont',
  OPARIN = 'Aleksandr Oparin',
  HALDANE = 'J.B.S. Haldane'
}

export interface ActivityItem {
  title: string;
  definition: string;
  interactiveQuestion: string;
  answer: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // Index
  explanation: string;
}

export interface JeopardyCategory {
  category: string;
  questions: {
    points: number;
    question: string;
    answer: string;
  }[];
}

export interface FamilyFeudQuestion {
  question: string;
  answers: {
    text: string;
    points: number;
  }[];
}

export interface GeneratedContent {
  activities?: ActivityItem[];
  quiz?: QuizQuestion[];
  jeopardy?: JeopardyCategory[];
  familyFeud?: FamilyFeudQuestion[];
  hangmanWords?: { word: string; hint: string }[];
  ticTacToeQuestions?: QuizQuestion[];
}
